import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";
import {
  MAX_PHOTO_BYTES,
  type TicketPhoto,
  type TicketRecord,
} from "@/lib/tickets/types";

const TICKET_BLOB_PREFIX = "tickets-private/";
const PHOTO_BLOB_PREFIX = "support-photos/";
const LOCAL_DIR = path.join(process.cwd(), ".local-tickets");

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
]);

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/**
 * Derive an unguessable blob key for a ticket ID so ticket JSON records
 * (which contain client contact numbers & emails) cannot be enumerated or
 * guessed even when stored in a public Vercel Blob store.
 */
function ticketBlobPathname(ticketId: string): string {
  const secret =
    process.env.BLOB_READ_WRITE_TOKEN ||
    process.env.SUPPORT_ADMIN_PASSWORD ||
    "kp-local-dev";
  const hash = crypto
    .createHmac("sha256", secret)
    .update(`ticket:${ticketId}`)
    .digest("hex")
    .slice(0, 32);
  return `${TICKET_BLOB_PREFIX}${hash}.json`;
}

function sanitizeFilename(name: string): string {
  const base = path.basename(name || "photo.jpg").toLowerCase();
  const cleaned = base.replace(/[^a-z0-9._-]/g, "-").replace(/-+/g, "-");
  return cleaned.slice(0, 60) || "photo.jpg";
}

export function validatePhotoFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return `Unsupported file type for "${file.name}". Please upload JPG, PNG, WebP, GIF, or HEIC images.`;
  }
  if (file.size <= 0) {
    return `File "${file.name}" is empty.`;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return `File "${file.name}" exceeds the 5 MB limit.`;
  }
  return null;
}

export async function uploadTicketPhoto(
  ticketId: string,
  file: File,
): Promise<TicketPhoto> {
  const safeName = sanitizeFilename(file.name);
  const rand = crypto.randomBytes(6).toString("hex");
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (hasBlobToken()) {
    const pathname = `${PHOTO_BLOB_PREFIX}${ticketId}/${rand}-${safeName}`;
    const blob = await put(pathname, buffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type || "image/jpeg",
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return {
      url: blob.url,
      filename: file.name || safeName,
      contentType: file.type || "image/jpeg",
      size: file.size,
    };
  }

  // Local dev fallback when BLOB_READ_WRITE_TOKEN is not configured
  const publicDir = path.join(process.cwd(), "public", "uploads-dev", ticketId);
  await fs.mkdir(publicDir, { recursive: true });
  const diskName = `${rand}-${safeName}`;
  await fs.writeFile(path.join(publicDir, diskName), buffer);
  return {
    url: `/uploads-dev/${ticketId}/${diskName}`,
    filename: file.name || safeName,
    contentType: file.type || "image/jpeg",
    size: file.size,
  };
}

export async function saveTicket(ticket: TicketRecord): Promise<void> {
  const payload = JSON.stringify(ticket, null, 2);

  if (hasBlobToken()) {
    const pathname = ticketBlobPathname(ticket.ticketId);
    await put(pathname, payload, {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return;
  }

  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(
    path.join(LOCAL_DIR, `${ticket.ticketId}.json`),
    payload,
    "utf8",
  );
}

async function fetchBlobJson<T>(url: string): Promise<T | null> {
  const bust = `${url}${url.includes("?") ? "&" : "?"}_t=${Date.now()}`;
  const res = await fetch(bust, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

export async function getTicket(ticketId: string): Promise<TicketRecord | null> {
  if (hasBlobToken()) {
    const pathname = ticketBlobPathname(ticketId);
    const { blobs } = await list({ prefix: pathname, limit: 5 });
    const match = blobs.find((b) => b.pathname === pathname);
    if (!match) return null;
    return fetchBlobJson<TicketRecord>(match.url);
  }

  try {
    const raw = await fs.readFile(
      path.join(LOCAL_DIR, `${ticketId}.json`),
      "utf8",
    );
    return JSON.parse(raw) as TicketRecord;
  } catch {
    return null;
  }
}

export async function listTickets(): Promise<TicketRecord[]> {
  if (hasBlobToken()) {
    const allBlobs: { url: string; pathname: string }[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({
        prefix: TICKET_BLOB_PREFIX,
        limit: 1000,
        cursor,
      });
      for (const b of page.blobs) {
        if (b.pathname.endsWith(".json")) {
          allBlobs.push({ url: b.url, pathname: b.pathname });
        }
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);

    const records: TicketRecord[] = [];
    const batchSize = 12;
    for (let i = 0; i < allBlobs.length; i += batchSize) {
      const batch = allBlobs.slice(i, i + batchSize);
      const loaded = await Promise.all(
        batch.map((b) => fetchBlobJson<TicketRecord>(b.url).catch(() => null)),
      );
      for (const item of loaded) {
        if (item && item.ticketId) records.push(item);
      }
    }

    return records.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  try {
    const files = await fs.readdir(LOCAL_DIR);
    const records: TicketRecord[] = [];
    for (const f of files) {
      if (!f.endsWith(".json")) continue;
      try {
        const raw = await fs.readFile(path.join(LOCAL_DIR, f), "utf8");
        const parsed = JSON.parse(raw) as TicketRecord;
        if (parsed.ticketId) records.push(parsed);
      } catch {
        // skip corrupted local file
      }
    }
    return records.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  } catch {
    return [];
  }
}

export async function deleteTicket(ticketId: string): Promise<void> {
  if (hasBlobToken()) {
    const pathname = ticketBlobPathname(ticketId);
    const [{ blobs: ticketBlobs }, { blobs: photoBlobs }] = await Promise.all([
      list({ prefix: pathname, limit: 5 }),
      list({ prefix: `${PHOTO_BLOB_PREFIX}${ticketId}/`, limit: 20 }),
    ]);
    const urls = [...ticketBlobs, ...photoBlobs].map((b) => b.url);
    if (urls.length > 0) {
      await del(urls);
    }
    return;
  }

  await fs.rm(path.join(LOCAL_DIR, `${ticketId}.json`), { force: true });
}
