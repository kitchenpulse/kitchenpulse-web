import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/tickets/auth";
import { listTickets } from "@/lib/tickets/storage";
import { isClientEmailConfigured } from "@/lib/tickets/email";
import { getTicketsSheetUrl, isSheetSyncConfigured } from "@/lib/tickets/sheets";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const tickets = await listTickets();
    return NextResponse.json(
      {
        tickets,
        sheetUrl: getTicketsSheetUrl(),
        emailConfigured: isClientEmailConfigured(),
        sheetSyncConfigured: isSheetSyncConfigured(),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[support/admin/tickets] GET failed:", err);
    return NextResponse.json(
      { error: "Could not load tickets." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
