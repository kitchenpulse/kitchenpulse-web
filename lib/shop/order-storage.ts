import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import type { OrderResult } from "./order";

const ORDER_BLOB_PREFIX = "orders-private/";
const RZP_INDEX_PREFIX = "orders-rzp-index/";
const LOCAL_DIR = path.join(process.cwd(), ".local-orders");

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

function hmacKey(namespace: string, id: string): string {
  const secret =
    process.env.BLOB_READ_WRITE_TOKEN ||
    process.env.RAZORPAY_KEY_SECRET ||
    "kp-local-orders";
  return crypto
    .createHmac("sha256", secret)
    .update(`${namespace}:${id}`)
    .digest("hex")
    .slice(0, 32);
}

function orderBlobPath(orderId: string): string {
  return `${ORDER_BLOB_PREFIX}${hmacKey("order", orderId)}.json`;
}

function rzpIndexBlobPath(razorpayOrderId: string): string {
  return `${RZP_INDEX_PREFIX}${hmacKey("rzp", razorpayOrderId)}.json`;
}

async function readBlobJson<T>(pathname: string): Promise<T | null> {
  if (!hasBlobToken()) return null;
  const { blobs } = await list({ prefix: pathname, limit: 1 });
  const match = blobs.find((b) => b.pathname === pathname);
  if (!match) return null;
  const res = await fetch(match.url, { cache: "no-store" });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

async function writeBlobJson(pathname: string, data: unknown): Promise<void> {
  await put(pathname, JSON.stringify(data), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
}

async function readLocalJson<T>(filename: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(path.join(LOCAL_DIR, filename), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeLocalJson(filename: string, data: unknown): Promise<void> {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, filename), JSON.stringify(data, null, 2), "utf8");
}

export async function saveOrder(order: OrderResult): Promise<void> {
  if (hasBlobToken()) {
    await writeBlobJson(orderBlobPath(order.orderId), order);
    if (order.razorpayOrderId) {
      await writeBlobJson(rzpIndexBlobPath(order.razorpayOrderId), { orderId: order.orderId });
    }
    return;
  }
  await writeLocalJson(`order-${order.orderId}.json`, order);
  if (order.razorpayOrderId) {
    await writeLocalJson(`rzp-${order.razorpayOrderId}.json`, { orderId: order.orderId });
  }
}

export async function getOrderById(orderId: string): Promise<OrderResult | null> {
  if (!orderId) return null;
  if (hasBlobToken()) {
    return readBlobJson<OrderResult>(orderBlobPath(orderId));
  }
  return readLocalJson<OrderResult>(`order-${orderId}.json`);
}

export async function getOrderByRazorpayOrderId(razorpayOrderId: string): Promise<OrderResult | null> {
  if (!razorpayOrderId) return null;
  const idx = hasBlobToken()
    ? await readBlobJson<{ orderId: string }>(rzpIndexBlobPath(razorpayOrderId))
    : await readLocalJson<{ orderId: string }>(`rzp-${razorpayOrderId}.json`);
  if (!idx?.orderId) return null;
  return getOrderById(idx.orderId);
}
