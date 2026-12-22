export const TICKET_STATUSES = [
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];

export interface TicketPhoto {
  url: string;
  filename: string;
  contentType: string;
  size: number;
}

export interface TicketReply {
  id: string;
  message: string;
  statusAfter: TicketStatus;
  createdAt: string; // ISO UTC
  emailSent: boolean;
  emailSkipReason?: string;
}

export interface TicketRecord {
  ticketId: string;
  contactNumber: string; // normalized 10-digit Indian mobile
  contactDisplay: string; // e.g. +91 98765 43210
  brandName: string;
  outletLocation: string;
  issueDescription: string;
  email?: string;
  photos: TicketPhoto[];
  status: TicketStatus;
  replies: TicketReply[];
  createdAt: string; // ISO UTC
  updatedAt: string; // ISO UTC
}

export interface PublicTicketReply {
  id: string;
  message: string;
  statusAfter: TicketStatus;
  createdAt: string;
}

/** Public view returned by GET /api/support/tickets/[id] — omits phone & email for privacy. */
export interface PublicTicketView {
  ticketId: string;
  brandName: string;
  outletLocation: string;
  issueDescription: string;
  photos: TicketPhoto[];
  status: TicketStatus;
  replies: PublicTicketReply[];
  createdAt: string;
  updatedAt: string;
}

export const SUPPORT_WHATSAPP_NUMBER = "919082736776";
export const SUPPORT_PHONE_DISPLAY = "+91 90827 36776";
export const SUPPORT_EMAIL_TO = "info@kitchenpulse.in";
export const SITE_ORIGIN = "https://kitchenpulse.in";
export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

export const TICKET_ID_RE = /^KPT-\d{6}-[A-Z0-9]{4}$/;

export function isValidStatus(value: unknown): value is TicketStatus {
  return typeof value === "string" && (TICKET_STATUSES as readonly string[]).includes(value);
}

export function normalizeIndianMobile(
  raw: string,
): { digits: string; display: string } | null {
  const digitsOnly = raw.replace(/\D/g, "");
  let ten = digitsOnly;
  if (ten.length === 12 && ten.startsWith("91")) {
    ten = ten.slice(2);
  } else if (ten.length === 11 && ten.startsWith("0")) {
    ten = ten.slice(1);
  }
  if (!/^[6-9]\d{9}$/.test(ten)) {
    return null;
  }
  return {
    digits: ten,
    display: `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`,
  };
}

export function normalizeTicketId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function generateTicketId(): string {
  const ist = new Date(Date.now() + 5.5 * 3600 * 1000);
  const yymmdd = ist.toISOString().slice(2, 10).replace(/-/g, "");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KPT-${yymmdd}-${suffix}`;
}

export function formatIst(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return (
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(d) + " IST"
  );
}

export function toPublicTicket(ticket: TicketRecord): PublicTicketView {
  return {
    ticketId: ticket.ticketId,
    brandName: ticket.brandName,
    outletLocation: ticket.outletLocation,
    issueDescription: ticket.issueDescription,
    photos: ticket.photos,
    status: ticket.status,
    replies: ticket.replies.map((r) => ({
      id: r.id,
      message: r.message,
      statusAfter: r.statusAfter,
      createdAt: r.createdAt,
    })),
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
  };
}

export function ticketStatusUrl(ticketId: string): string {
  return `${SITE_ORIGIN}/support?ticket=${encodeURIComponent(ticketId)}`;
}

export function buildClientRaiseWhatsAppUrl(ticket: {
  ticketId: string;
  brandName: string;
  outletLocation: string;
  issueDescription: string;
}): string {
  const summary =
    ticket.issueDescription.length > 220
      ? `${ticket.issueDescription.slice(0, 217)}...`
      : ticket.issueDescription;
  const lines = [
    "Hi Kitchen Pulse Support, I just raised a client issue ticket:",
    `Ticket No: ${ticket.ticketId}`,
    `Brand: ${ticket.brandName}`,
    `Outlet: ${ticket.outletLocation}`,
    `Issue: ${summary}`,
    `Track status: ${ticketStatusUrl(ticket.ticketId)}`,
  ];
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildAdminConfirmWhatsAppUrl(ticket: TicketRecord): string {
  const lines = [
    `Hi from Kitchen Pulse Support! We have received your issue for ${ticket.brandName} (${ticket.outletLocation}).`,
    `Ticket No: ${ticket.ticketId}`,
    `Current Status: ${ticket.status}`,
    `Check live status & updates here: ${ticketStatusUrl(ticket.ticketId)}`,
  ];
  return `https://wa.me/91${ticket.contactNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildAdminReplyWhatsAppUrl(
  ticket: TicketRecord,
  replyMessage: string,
  status: TicketStatus,
): string {
  const lines = [
    `Update from Kitchen Pulse Support on Ticket ${ticket.ticketId} (${ticket.brandName} — ${ticket.outletLocation}):`,
    `Status: ${status}`,
    `Reply: ${replyMessage}`,
    `Track full history: ${ticketStatusUrl(ticket.ticketId)}`,
  ];
  return `https://wa.me/91${ticket.contactNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
