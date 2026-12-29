import { NextResponse } from "next/server";
import { makeOrderId, type OrderRequest, type OrderResult } from "@/lib/shop/order";
import { validateAndPriceOrder } from "@/lib/shop/order-server";
import { saveOrder } from "@/lib/shop/order-storage";
import { sendOrderEmails } from "@/lib/shop/order-email";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: OrderRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const priced = validateAndPriceOrder(body, { includeDelivery: false });
  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: 400 });
  }

  const order: OrderResult = {
    orderId: makeOrderId(),
    createdAt: new Date().toISOString(),
    customer: priced.customer,
    lines: priced.lines,
    subtotal: priced.subtotal,
    gst: priced.gst,
    total: priced.total,
    emailed: false,
    paymentMethod: "bank_transfer",
    paymentStatus: "bank_transfer",
  };

  const sent = await sendOrderEmails(order);
  order.emailed = sent.ok;
  if (sent.emailId) order.emailId = sent.emailId;

  await saveOrder(order).catch((e) => console.error("Failed to save bank-transfer order", e));
  console.log("KP_ORDER", JSON.stringify(order));
  return NextResponse.json(order);
}
