import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/tickets/auth";
import {
  TICKET_ID_RE,
  buildAdminConfirmWhatsAppUrl,
  buildAdminReplyWhatsAppUrl,
  isValidStatus,
  normalizeTicketId,
  type TicketReply,
  type TicketStatus,
} from "@/lib/tickets/types";
import { getTicket, saveTicket } from "@/lib/tickets/storage";
import { sendTicketReplyEmail } from "@/lib/tickets/email";
import { syncReplyToSheet, syncStatusToSheet } from "@/lib/tickets/sheets";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { id } = await context.params;
  const ticketId = normalizeTicketId(id || "");
  if (!TICKET_ID_RE.test(ticketId)) {
    return NextResponse.json({ error: "Invalid ticket ID." }, { status: 400 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    message?: unknown;
    status?: unknown;
  };

  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 3000) : "";
  const requestedStatus = body.status;

  if (requestedStatus !== undefined && !isValidStatus(requestedStatus)) {
    return NextResponse.json({ error: "Invalid ticket status." }, { status: 400 });
  }

  if (!message && requestedStatus === undefined) {
    return NextResponse.json(
      { error: "Provide a reply message or a status update." },
      { status: 400 },
    );
  }

  try {
    const ticket = await getTicket(ticketId);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
    }

    const nowIso = new Date().toISOString();
    const nextStatus: TicketStatus = requestedStatus ?? ticket.status;
    ticket.status = nextStatus;
    ticket.updatedAt = nowIso;

    let replyRecord: TicketReply | null = null;
    let emailSent = false;
    let emailSkipReason: string | undefined;

    if (message) {
      replyRecord = {
        id: crypto.randomBytes(6).toString("hex"),
        message,
        statusAfter: nextStatus,
        createdAt: nowIso,
        emailSent: false,
      };

      const emailRes = await sendTicketReplyEmail(ticket, replyRecord).catch(
        (err) => {
          console.error("[support/admin/reply] email error:", err);
          return { sent: false, reason: "send_failed" as const };
        },
      );
      emailSent = emailRes.sent;
      emailSkipReason = emailRes.reason;
      replyRecord.emailSent = emailSent;
      if (emailSkipReason) replyRecord.emailSkipReason = emailSkipReason;

      ticket.replies.push(replyRecord);
      await saveTicket(ticket);

      await syncReplyToSheet(ticket, replyRecord).catch((err) => {
        console.error("[support/admin/reply] sheet sync error:", err);
      });
    } else {
      await saveTicket(ticket);
      await syncStatusToSheet(ticket).catch((err) => {
        console.error("[support/admin/reply] status sheet sync error:", err);
      });
    }

    const whatsappConfirmUrl = buildAdminConfirmWhatsAppUrl(ticket);
    const whatsappReplyUrl = replyRecord
      ? buildAdminReplyWhatsAppUrl(ticket, replyRecord.message, nextStatus)
      : null;

    return NextResponse.json(
      {
        ticket,
        reply: replyRecord,
        emailSent,
        emailSkipReason,
        whatsappReplyUrl,
        whatsappConfirmUrl,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[support/admin/reply] POST failed:", err);
    return NextResponse.json(
      { error: "Could not save update. Please try again." },
      { status: 500 },
    );
  }
}
