import {
  SITE_ORIGIN,
  SUPPORT_EMAIL_TO,
  SUPPORT_PHONE_DISPLAY,
  formatIst,
  ticketStatusUrl,
  type TicketRecord,
  type TicketReply,
} from "@/lib/tickets/types";

const DEFAULT_INTERNAL_FROM = "Kitchen Pulse Support <onboarding@resend.dev>";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export interface ClientEmailResult {
  sent: boolean;
  reason?: "no_client_email" | "unverified_from_domain" | "missing_api_key" | "send_failed";
  emailId?: string;
}

export function isClientEmailConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() && process.env.SUPPORT_FROM_EMAIL?.trim(),
  );
}

async function sendViaResend(params: {
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return { ok: false, error: "missing_api_key" };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.from,
        to: params.to,
        reply_to: params.replyTo,
        subject: params.subject,
        html: params.html,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      console.error("[support/email] Resend failed:", res.status, data);
      return { ok: false, error: data.message || `HTTP ${res.status}` };
    }
    return { ok: true, id: data.id };
  } catch (err) {
    console.error("[support/email] Resend error:", err);
    return { ok: false, error: err instanceof Error ? err.message : "network_error" };
  }
}

export async function sendTicketCreatedEmails(ticket: TicketRecord): Promise<{
  internalSent: boolean;
  client: ClientEmailResult;
}> {
  const key = process.env.RESEND_API_KEY?.trim();
  const verifiedFrom = process.env.SUPPORT_FROM_EMAIL?.trim();
  const statusLink = ticketStatusUrl(ticket.ticketId);
  const adminLink = `${SITE_ORIGIN}/support/admin`;

  if (!key) {
    return {
      internalSent: false,
      client: { sent: false, reason: "missing_api_key" },
    };
  }

  const photosHtml = ticket.photos.length
    ? `<p><b>Photos (${ticket.photos.length}):</b></p><ul>${ticket.photos
        .map((p) => `<li><a href="${esc(p.url)}">${esc(p.filename)}</a></li>`)
        .join("")}</ul>`
    : "<p><b>Photos:</b> None attached</p>";

  const internalHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;color:#171614;">
      <h2 style="margin:0 0 12px;">New Client Issue Ticket: ${esc(ticket.ticketId)}</h2>
      <p style="margin:0 0 16px;color:#555;">Raised on ${esc(formatIst(ticket.createdAt))}</p>
      <table style="border-collapse:collapse;width:100%;margin-bottom:16px;">
        <tr><td style="padding:6px 8px;border:1px solid #ddd;"><b>Brand</b></td><td style="padding:6px 8px;border:1px solid #ddd;">${esc(ticket.brandName)}</td></tr>
        <tr><td style="padding:6px 8px;border:1px solid #ddd;"><b>Outlet Location</b></td><td style="padding:6px 8px;border:1px solid #ddd;">${esc(ticket.outletLocation)}</td></tr>
        <tr><td style="padding:6px 8px;border:1px solid #ddd;"><b>Contact Number</b></td><td style="padding:6px 8px;border:1px solid #ddd;">${esc(ticket.contactDisplay)}</td></tr>
        <tr><td style="padding:6px 8px;border:1px solid #ddd;"><b>Email</b></td><td style="padding:6px 8px;border:1px solid #ddd;">${esc(ticket.email || "Not provided")}</td></tr>
      </table>
      <p><b>Issue Description:</b></p>
      <p style="white-space:pre-wrap;background:#f7f5f2;padding:12px;border-left:3px solid #f97316;">${esc(ticket.issueDescription)}</p>
      ${photosHtml}
      <p style="margin-top:20px;">
        <a href="${esc(adminLink)}" style="display:inline-block;background:#f97316;color:#fff;padding:10px 18px;text-decoration:none;font-weight:bold;">Open Support Dashboard</a>
        &nbsp;&nbsp;
        <a href="${esc(statusLink)}" style="color:#c2410c;">View Public Status Page</a>
      </p>
    </div>
  `;

  const internalRes = await sendViaResend({
    from: verifiedFrom || DEFAULT_INTERNAL_FROM,
    to: [SUPPORT_EMAIL_TO],
    replyTo: ticket.email || undefined,
    subject: `[${ticket.ticketId}] New client issue — ${ticket.brandName} (${ticket.outletLocation})`,
    html: internalHtml,
  });

  if (!ticket.email) {
    return {
      internalSent: internalRes.ok,
      client: { sent: false, reason: "no_client_email" },
    };
  }

  if (!verifiedFrom) {
    return {
      internalSent: internalRes.ok,
      client: { sent: false, reason: "unverified_from_domain" },
    };
  }

  const clientHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;color:#171614;">
      <p style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#f97316;margin:0 0 8px;">Kitchen Pulse Support</p>
      <h2 style="margin:0 0 12px;">We've received your issue — ${esc(ticket.ticketId)}</h2>
      <p>Thank you for reaching out. Our team has logged your issue for <b>${esc(ticket.brandName)}</b> (${esc(ticket.outletLocation)}) and will get back to you shortly.</p>
      <p style="background:#f7f5f2;padding:14px;border-left:3px solid #f97316;">
        <b>Ticket Number:</b> ${esc(ticket.ticketId)}<br/>
        <b>Status:</b> ${esc(ticket.status)}
      </p>
      <p style="margin:20px 0;">
        <a href="${esc(statusLink)}" style="display:inline-block;background:#f97316;color:#fff;padding:10px 18px;text-decoration:none;font-weight:bold;">Check Ticket Status</a>
      </p>
      <p style="font-size:13px;color:#555;">Need urgent help? Call or WhatsApp us on ${SUPPORT_PHONE_DISPLAY} or reply to this email.</p>
    </div>
  `;

  const clientRes = await sendViaResend({
    from: verifiedFrom,
    to: [ticket.email],
    replyTo: SUPPORT_EMAIL_TO,
    subject: `Ticket ${ticket.ticketId} received — Kitchen Pulse Support`,
    html: clientHtml,
  });

  return {
    internalSent: internalRes.ok,
    client: clientRes.ok
      ? { sent: true, emailId: clientRes.id }
      : { sent: false, reason: "send_failed" },
  };
}

export async function sendTicketReplyEmail(
  ticket: TicketRecord,
  reply: TicketReply,
): Promise<ClientEmailResult> {
  if (!ticket.email) {
    return { sent: false, reason: "no_client_email" };
  }
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    return { sent: false, reason: "missing_api_key" };
  }
  const verifiedFrom = process.env.SUPPORT_FROM_EMAIL?.trim();
  if (!verifiedFrom) {
    return { sent: false, reason: "unverified_from_domain" };
  }

  const statusLink = ticketStatusUrl(ticket.ticketId);
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;color:#171614;">
      <p style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#f97316;margin:0 0 8px;">Kitchen Pulse Support Update</p>
      <h2 style="margin:0 0 12px;">Update on Ticket ${esc(ticket.ticketId)}</h2>
      <p><b>Brand:</b> ${esc(ticket.brandName)} — ${esc(ticket.outletLocation)}<br/>
      <b>Current Status:</b> ${esc(reply.statusAfter)}</p>
      <p style="white-space:pre-wrap;background:#f7f5f2;padding:14px;border-left:3px solid #f97316;">${esc(reply.message)}</p>
      <p style="margin:20px 0;">
        <a href="${esc(statusLink)}" style="display:inline-block;background:#f97316;color:#fff;padding:10px 18px;text-decoration:none;font-weight:bold;">View Full Ticket History</a>
      </p>
      <p style="font-size:13px;color:#555;">You can reply to this email or WhatsApp us on ${SUPPORT_PHONE_DISPLAY}.</p>
    </div>
  `;

  const res = await sendViaResend({
    from: verifiedFrom,
    to: [ticket.email],
    replyTo: SUPPORT_EMAIL_TO,
    subject: `[${ticket.ticketId}] Update (${reply.statusAfter}) — Kitchen Pulse Support`,
    html,
  });

  return res.ok
    ? { sent: true, emailId: res.id }
    : { sent: false, reason: "send_failed" };
}
