import { NextResponse } from "next/server";
import {
  TICKET_ID_RE,
  normalizeTicketId,
  toPublicTicket,
} from "@/lib/tickets/types";
import { getTicket } from "@/lib/tickets/storage";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ticketId = normalizeTicketId(id || "");

  if (!TICKET_ID_RE.test(ticketId)) {
    return NextResponse.json(
      { error: "Invalid ticket number format. Expected format: KPT-YYMMDD-XXXX." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const ticket = await getTicket(ticketId);
    if (!ticket) {
      return NextResponse.json(
        { error: `No ticket found for ${ticketId}. Please double-check the ticket number.` },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { ticket: toPublicTicket(ticket) },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[support/tickets/[id]] GET failed:", err);
    return NextResponse.json(
      { error: "Could not look up ticket status right now. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
