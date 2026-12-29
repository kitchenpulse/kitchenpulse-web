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

export async function POST(req: Request) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  }

  let body: {
    orderId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
  }

  const rzpOrderId = typeof body.razorpay_order_id === "string" ? body.razorpay_order_id.trim() : "";
  const rzpPaymentId = typeof body.razorpay_payment_id === "string" ? body.razorpay_payment_id.trim() : "";
  const rzpSignature = typeof body.razorpay_signature === "string" ? body.razorpay_signature.trim() : "";
  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";

  if (!rzpOrderId || !rzpPaymentId || !rzpSignature) {
    return NextResponse.json({ error: "Missing Razorpay payment fields." }, { status: 400 });
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${rzpOrderId}|${rzpPaymentId}`)
    .digest("hex");

  if (!timingSafeEqualHex(expected, rzpSignature)) {
    console.warn("KP_RAZORPAY_VERIFY_INVALID_SIGNATURE", { orderId, rzpOrderId, rzpPaymentId });
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  const stored = (orderId ? await getOrderById(orderId) : null) ?? (await getOrderByRazorpayOrderId(rzpOrderId));
  if (!stored) {
    console.error("KP_RAZORPAY_VERIFY_ORDER_NOT_FOUND", { orderId, rzpOrderId, rzpPaymentId });
    return NextResponse.json(
      { error: "Order record not found. Your payment ID is " + rzpPaymentId + " — please contact info@kitchenpulse.in." },
      { status: 404 },
    );
  }

  if (stored.razorpayOrderId && stored.razorpayOrderId !== rzpOrderId) {
    return NextResponse.json({ error: "Order ID mismatch." }, { status: 400 });
  }

  const alreadyPaid = stored.paymentStatus === "paid";
  stored.paymentMethod = "razorpay";
  stored.paymentStatus = "paid";
  stored.razorpayOrderId = rzpOrderId;
  stored.razorpayPaymentId = rzpPaymentId;
  if (!stored.paidAt) stored.paidAt = new Date().toISOString();

  if (!stored.emailed) {
    const sent = await sendOrderEmails(stored);
    stored.emailed = sent.ok;
    if (sent.emailId) stored.emailId = sent.emailId;
  }

  await saveOrder(stored).catch((e) => console.error("Failed to save verified order", e));
  if (!alreadyPaid) {
    console.log("KP_RAZORPAY_ORDER_PAID", JSON.stringify(stored));
  }

  return NextResponse.json(stored);
}
