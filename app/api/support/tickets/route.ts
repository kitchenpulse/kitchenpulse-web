import { NextResponse } from "next/server";
import {
  MAX_PHOTOS,
  buildClientRaiseWhatsAppUrl,
  generateTicketId,
  normalizeIndianMobile,
  ticketStatusUrl,
  toPublicTicket,
  type TicketPhoto,
  type TicketRecord,
} from "@/lib/tickets/types";
import {
  getTicket,
  saveTicket,
  uploadTicketPhoto,
  validatePhotoFile,
} from "@/lib/tickets/storage";
import { sendTicketCreatedEmails } from "@/lib/tickets/email";
import { syncTicketCreatedToSheet } from "@/lib/tickets/sheets";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(val: FormDataEntryValue | null, max = 500): string {
  return typeof val === "string" ? val.trim().slice(0, max) : "";
}

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return bad("Expected multipart/form-data request.");
    }

    const form = await req.formData();

    const contactRaw = str(form.get("contactNumber"), 40);
    const brandName = str(form.get("brandName"), 120);
    const outletLocation = str(form.get("outletLocation"), 200);
    const issueDescription = str(form.get("issueDescription"), 3000);
    const emailRaw = str(form.get("email"), 160).toLowerCase();

    const phone = normalizeIndianMobile(contactRaw);
    if (!phone) {
      return bad(
        "Please enter a valid 10-digit Indian mobile number (e.g. 98765 43210).",
      );
    }
    if (!brandName || brandName.length < 2) {
      return bad("Please enter your brand name.");
    }
    if (!outletLocation || outletLocation.length < 2) {
      return bad("Please enter the outlet location.");
    }
    if (!issueDescription || issueDescription.length < 5) {
      return bad("Please describe the issue (at least 5 characters).");
    }
    if (emailRaw && !EMAIL_RE.test(emailRaw)) {
      return bad("Please enter a valid email address, or leave it blank.");
    }

    // Collect photo uploads
    const photoEntries = form.getAll("photos").filter(
      (entry): entry is File => entry instanceof File && entry.size > 0,
    );

    if (photoEntries.length > MAX_PHOTOS) {
      return bad(`You can upload up to ${MAX_PHOTOS} photos per ticket.`);
    }

    for (const file of photoEntries) {
      const validationError = validatePhotoFile(file);
      if (validationError) return bad(validationError);
    }

    // Generate a unique ticket ID
    let ticketId = generateTicketId();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await getTicket(ticketId);
      if (!exists) break;
      ticketId = generateTicketId();
    }

    // Upload photos in parallel
    const photos: TicketPhoto[] = photoEntries.length
      ? await Promise.all(
          photoEntries.map((file) => uploadTicketPhoto(ticketId, file)),
        )
      : [];

    const nowIso = new Date().toISOString();
    const record: TicketRecord = {
      ticketId,
      contactNumber: phone.digits,
      contactDisplay: phone.display,
      brandName,
      outletLocation,
      issueDescription,
      ...(emailRaw ? { email: emailRaw } : {}),
      photos,
      status: "Open",
      replies: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveTicket(record);

    // Fire email & Google Sheet sync in parallel — fail-safe so ticket creation always succeeds
    const [emailResult, sheetResult] = await Promise.all([
      sendTicketCreatedEmails(record).catch((err) => {
        console.error("[support/tickets] email error:", err);
        return {
          internalSent: false,
          client: { sent: false, reason: "send_failed" as const },
        };
      }),
      syncTicketCreatedToSheet(record).catch((err) => {
        console.error("[support/tickets] sheet sync error:", err);
        return { synced: false, error: "sync_failed" };
      }),
    ]);

    return NextResponse.json(
      {
        ticket: toPublicTicket(record),
        statusUrl: ticketStatusUrl(record.ticketId),
        whatsappUrl: buildClientRaiseWhatsAppUrl(record),
        emailStatus: {
          internalSent: emailResult.internalSent,
          clientSent: emailResult.client.sent,
          clientReason: emailResult.client.reason,
        },
        sheetSynced: sheetResult.synced,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[support/tickets] POST failed:", err);
    return NextResponse.json(
      { error: "Could not submit your ticket right now. Please try again or WhatsApp us." },
      { status: 500 },
    );
  }
}
