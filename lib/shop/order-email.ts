import {
  BANK_DETAILS,
  ONLINE_ORDER_CONFIRM_TEXT,
  ORDER_CONFIRM_TEXT,
  ORDER_EMAIL_TO,
  STORE_FROM_EMAIL,
} from "./config";
import { addressText, type OrderResult } from "./order";

const inr = (n: number) => "Rs " + Math.round(n).toLocaleString("en-IN");
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function sendOrderEmails(
  order: OrderResult,
): Promise<{ ok: boolean; emailId?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false };

  const c = order.customer;
  const isPaidOnline = order.paymentMethod === "razorpay" && order.paymentStatus === "paid";
  const delivery = order.deliveryCharge ?? 0;

  const rows = order.lines
    .map(
      (l) =>
        `<tr><td>${esc(l.name)}${l.variantName ? ` (${esc(l.variantName)})` : ""}<br><small>${esc(l.sku ?? "")} · https://kitchenpulse.in/shop/${l.slug}</small></td><td>${l.qty}</td><td>${inr(l.price)}</td><td>${l.gstRate}%</td><td>${inr(l.lineTotal)}</td>${isPaidOnline ? `<td>${inr(l.deliveryCharge ?? 0)}</td>` : ""}</tr>`,
    )
    .join("");

  const paymentSummary = isPaidOnline
    ? `<p><b>Payment status:</b> PAID online via Razorpay<br>Razorpay Payment ID: ${esc(order.razorpayPaymentId || "-")}<br>Razorpay Order ID: ${esc(order.razorpayOrderId || "-")}</p>`
    : `<p><b>Payment method:</b> Bank transfer (unpaid)<br>Customer was shown bank details: ${esc(BANK_DETAILS.accountName)}, ${esc(BANK_DETAILS.bankName)}, A/c ${esc(BANK_DETAILS.accountNumber)}, IFSC ${esc(BANK_DETAILS.ifsc)}.</p>`;

  const totalsHtml = isPaidOnline
    ? `<p>Subtotal (excl. GST): ${inr(order.subtotal)}<br>GST: ${inr(order.gst)}<br>Delivery charges: ${inr(delivery)}<br><b>Total paid: ${inr(order.total)}</b></p>`
    : `<p>Subtotal: ${inr(order.subtotal)}<br>GST: ${inr(order.gst)}<br><b>Total: ${inr(order.total)}</b> (logistics extra, to be confirmed on call)</p>`;

  const html = `<h2>${isPaidOnline ? "Paid" : "New"} Pulse Pantry order ${esc(order.orderId)}</h2>
<p><b>${esc(c.name)}</b>${c.company ? ` — ${esc(c.company)}` : ""}<br>Phone: ${esc(c.phone)}<br>Email: ${esc(c.email)}<br>GSTIN: ${esc(c.gstin || "-")}</p>
<p><b>Billing:</b> ${esc(addressText(c.billing))}<br><b>Shipping:</b> ${esc(addressText(c.shipping))}</p>
<p><b>Notes:</b> ${esc(c.notes || "-")}</p>
${paymentSummary}
<table border="1" cellpadding="6" cellspacing="0"><tr><th>Item</th><th>Qty</th><th>Unit (excl. GST)</th><th>GST</th><th>Line (excl. GST)</th>${isPaidOnline ? "<th>Delivery</th>" : ""}</tr>${rows}</table>
${totalsHtml}
<p>${esc(isPaidOnline ? ONLINE_ORDER_CONFIRM_TEXT : ORDER_CONFIRM_TEXT)}</p>`;

  const send = (to: string[], subject: string, body: string) =>
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.ORDER_FROM_EMAIL || STORE_FROM_EMAIL,
        to,
        reply_to: c.email,
        subject,
        html: body,
      }),
    });

  try {
    const subjectPrefix = isPaidOnline ? "Paid Pulse Pantry order" : "New Pulse Pantry order";
    const res = await send(
      [ORDER_EMAIL_TO],
      `${subjectPrefix} ${order.orderId} — ${c.name}${c.company ? ` (${c.company})` : ""} — ${inr(order.total)}`,
      html,
    );
    const body = await res.text();
    if (!res.ok) {
      console.error("Resend error", res.status, body);
      return { ok: false };
    }
    let emailId: string | undefined;
    try {
      emailId = JSON.parse(body).id;
    } catch {
      /* ignore */
    }
    // Customer confirmation requires ORDER_FROM_EMAIL on a verified Resend domain.
    if (process.env.ORDER_FROM_EMAIL) {
      await send(
        [c.email],
        `${isPaidOnline ? "Payment confirmed — " : ""}Your Pulse Pantry order ${order.orderId}`,
        html,
      ).catch((e) => console.error("Customer email failed", e));
    }
    return { ok: true, emailId };
  } catch (e) {
    console.error("Order email failed", e);
    return { ok: false };
  }
}
