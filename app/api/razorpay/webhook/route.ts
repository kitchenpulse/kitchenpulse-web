import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getOrderById, getOrderByRazorpayOrderId, saveOrder } from "@/lib/shop/order-storage";
import { sendOrderEmails } from "@/lib/shop/order-email";

export const runtime = "nodejs";

function timingSafeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length === 0 || bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

type WebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        notes?: Record<string, string>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        receipt?: string;
        notes?: Record<string, string>;
      };
    };
  };
};

export async function POST(req: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret is not configured." }, { status: 503 });
  }

  const signature = req.headers.get("x-razorpay-signature")?.trim() ?? "";
  if (!signature) {
    return NextResponse.json({ error: "Missing X-Razorpay-Signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");

  if (!timingSafeEqualHex(expected, signature)) {
    console.warn("KP_RAZORPAY_WEBHOOK_INVALID_SIGNATURE");
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  let data: WebhookPayload;
  try {
    data = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const event = data.event ?? "";
  if (event !== "payment.captured" && event !== "order.paid") {
    return NextResponse.json({ ok: true, ignored: event });
  }

  const paymentEntity = data.payload?.payment?.entity;
  const orderEntity = data.payload?.order?.entity;
  const rzpOrderId = paymentEntity?.order_id ?? orderEntity?.id ?? "";
  const rzpPaymentId = paymentEntity?.id ?? "";
  const kpOrderId =
    paymentEntity?.notes?.orderId ??
    orderEntity?.notes?.orderId ??
    orderEntity?.receipt ??
    "";

  const stored =
    (kpOrderId ? await getOrderById(kpOrderId) : null) ??
    (rzpOrderId ? await getOrderByRazorpayOrderId(rzpOrderId) : null);

  if (!stored) {
    console.warn("KP_RAZORPAY_WEBHOOK_ORDER_NOT_FOUND", { event, kpOrderId, rzpOrderId, rzpPaymentId });
    // Return 200 so Razorpay does not retry indefinitely for non-store orders on the same account.
    return NextResponse.json({ ok: true, found: false });
  }

  const alreadyPaid = stored.paymentStatus === "paid";
  stored.paymentMethod = "razorpay";
  stored.paymentStatus = "paid";
  if (rzpOrderId) stored.razorpayOrderId = rzpOrderId;
  if (rzpPaymentId) stored.razorpayPaymentId = rzpPaymentId;
  if (!stored.paidAt) stored.paidAt = new Date().toISOString();

  if (!stored.emailed) {
    const sent = await sendOrderEmails(stored);
    stored.emailed = sent.ok;
    if (sent.emailId) stored.emailId = sent.emailId;
  }

  await saveOrder(stored).catch((e) => console.error("Webhook failed to save order", e));
  console.log("KP_RAZORPAY_WEBHOOK", JSON.stringify({ event, orderId: stored.orderId, rzpOrderId, rzpPaymentId, alreadyPaid }));

  return NextResponse.json({ ok: true, orderId: stored.orderId });
}
