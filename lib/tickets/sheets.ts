import {
  formatIst,
  type TicketRecord,
  type TicketReply,
} from "@/lib/tickets/types";

export interface SheetSyncResult {
  synced: boolean;
  skipped?: boolean;
  error?: string;
}

export function isSheetSyncConfigured(): boolean {
  return Boolean(process.env.TICKETS_SHEET_WEBHOOK_URL?.trim());
}

export function getTicketsSheetUrl(): string {
  return (
    process.env.TICKETS_SHEET_URL?.trim() ||
    process.env.NEXT_PUBLIC_TICKETS_SHEET_URL?.trim() ||
    ""
  );
}

function ticketSheetRow(ticket: TicketRecord) {
  const latestReply =
    ticket.replies.length > 0
      ? ticket.replies[ticket.replies.length - 1].message
      : "";
  return {
    ticketId: ticket.ticketId,
    createdAtIst: formatIst(ticket.createdAt),
    status: ticket.status,
    brandName: ticket.brandName,
    outletLocation: ticket.outletLocation,
    contactNumber: ticket.contactDisplay,
    email: ticket.email ?? "",
    issueDescription: ticket.issueDescription,
    photoUrls: ticket.photos.map((p) => p.url).join("\n"),
    latestReply,
    lastUpdatedIst: formatIst(ticket.updatedAt),
  };
}

async function postSheetWebhook(payload: Record<string, unknown>): Promise<SheetSyncResult> {
  const url = process.env.TICKETS_SHEET_WEBHOOK_URL?.trim();
  if (!url) {
    return { synced: false, skipped: true };
  }

  const secret = process.env.TICKETS_SHEET_WEBHOOK_SECRET?.trim() || "";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, secret }),
      redirect: "follow",
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("[support/sheets] webhook HTTP error", res.status, text.slice(0, 300));
      return { synced: false, error: `HTTP ${res.status}` };
    }
    return { synced: true };
  } catch (err) {
    console.error("[support/sheets] webhook sync failed:", err);
    return {
      synced: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function syncTicketCreatedToSheet(
  ticket: TicketRecord,
): Promise<SheetSyncResult> {
  return postSheetWebhook({
    action: "create_ticket",
    ticket: ticketSheetRow(ticket),
  });
}

export async function syncReplyToSheet(
  ticket: TicketRecord,
  reply: TicketReply,
): Promise<SheetSyncResult> {
  return postSheetWebhook({
    action: "add_reply",
    ticket: ticketSheetRow(ticket),
    reply: {
      ticketId: ticket.ticketId,
      timestampIst: formatIst(reply.createdAt),
      statusAfter: reply.statusAfter,
      replyMessage: reply.message,
      emailSent: reply.emailSent ? "Yes" : "No",
    },
  });
}

export async function syncStatusToSheet(
  ticket: TicketRecord,
): Promise<SheetSyncResult> {
  return postSheetWebhook({
    action: "update_status",
    ticket: ticketSheetRow(ticket),
  });
}
