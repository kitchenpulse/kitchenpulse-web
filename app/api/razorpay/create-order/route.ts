import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { isRazorpayServerConfigured } from "@/lib/shop/config";
import { makeOrderId, type OrderRequest, type OrderResult } from "@/lib/shop/order";
import { validateAndPriceOrder } from "@/lib/shop/order-server";
import { saveOrder } from "@/lib/shop/order-storage";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!isRazorpayServerConfigured()) {
    return NextResponse.json(
      { error: "Online payments are not enabled yet. Please use bank transfer or contact us on WhatsApp." },
      { status: 503 },
    );
  }

  let body: OrderRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const priced = validateAndPriceOrder(body, { includeDelivery: true });
  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: 400 });
  }

  const amountPaise = Math.round(priced.total * 100);
  if (amountPaise < 100) {
    return NextResponse.json({ error: "Order total is below the minimum payable amount." }, { status: 400 });
  }

  const orderId = makeOrderId();
  const keyId = process.env.RAZORPAY_KEY_ID!.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();

  const razorpay = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  let rzpOrder: { id: string; amount: number | string; currency: string };
  try {
    rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: orderId,
      notes: {
        orderId,
        customerName: priced.customer.name,
        customerEmail: priced.customer.email,
        customerPhone: priced.customer.phone,
        gstin: priced.customer.gstin || "",
      },
    });
  } catch (err) {
    console.error("Razorpay order creation failed", err);
    return NextResponse.json(
      { error: "Could not initialize payment with Razorpay. Please try again." },
      { status: 502 },
    );
  }

  const pendingOrder: OrderResult = {
    orderId,
    createdAt: new Date().toISOString(),
    customer: priced.customer,
    lines: priced.lines,
    subtotal: priced.subtotal,
    gst: priced.gst,
    deliveryCharge: priced.deliveryCharge,
    total: priced.total,
    emailed: false,
    paymentMethod: "razorpay",
    paymentStatus: "pending",
    razorpayOrderId: rzpOrder.id,
  };

  try {
    await saveOrder(pendingOrder);
  } catch (err) {
    console.error("Failed to persist pending Razorpay order", err);
    return NextResponse.json(
      { error: "Could not save order record before payment. Please try again." },
      { status: 500 },
    );
  }

  console.log("KP_RAZORPAY_ORDER_CREATED", JSON.stringify({ orderId, razorpayOrderId: rzpOrder.id, total: priced.total }));

  return NextResponse.json({
    orderId,
    razorpayOrderId: rzpOrder.id,
    amountPaise,
    currency: rzpOrder.currency || "INR",
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() || keyId,
    subtotal: priced.subtotal,
    gst: priced.gst,
    deliveryCharge: priced.deliveryCharge,
    total: priced.total,
  });
}
