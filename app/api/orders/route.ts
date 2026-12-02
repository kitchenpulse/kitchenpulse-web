import { NextResponse } from "next/server";
import { isQuoteOnly } from "@/lib/shop/types";
import { getProduct } from "@/lib/shop/data";
import { BANK_DETAILS, ORDER_CONFIRM_TEXT, ORDER_EMAIL_TO, STORE_FROM_EMAIL } from "@/lib/shop/config";
import { GSTIN_RE, addressText, type Address, type OrderLine, type OrderRequest, type OrderResult } from "@/lib/shop/order";

export const runtime = "nodejs";

function bad(msg: string) {
  return NextResponse.json({ error: msg }, { status: 400 });
}
function str(v: unknown, max = 300) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function addr(v: unknown): Address | null {
  const a = (v ?? {}) as Record<string, unknown>;
  const out = {
    line1: str(a.line1),
    line2: str(a.line2),
    city: str(a.city, 100),
    state: str(a.state, 100),
    pincode: str(a.pincode, 10),
  };
  if (!out.line1 || !out.city || !out.state || !/^[1-9][0-9]{5}$/.test(out.pincode)) return null;
  return out;
}
function makeId() {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(2, 10).replace(/-/g, "");
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `KP-${d}-${r}`;
}
const inr = (n: number) => "Rs " + Math.round(n).toLocaleString("en-IN");
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

async function sendEmail(order: OrderResult): Promise<{ ok: boolean; emailId?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false };
  const c = order.customer;
  const rows = order.lines
    .map(
      (l) =>
        `<tr><td>${esc(l.name)}${l.variantName ? ` (${esc(l.variantName)})` : ""}<br><small>${esc(l.sku ?? "")} · https://kitchenpulse.in/shop/${l.slug}</small></td><td>${l.qty}</td><td>${inr(l.price)}</td><td>${l.gstRate}%</td><td>${inr(l.lineTotal)}</td></tr>`,
    )
    .join("");
  const html = `<h2>New Pulse Pantry order ${order.orderId}</h2>
<p><b>${esc(c.name)}</b>${c.company ? ` — ${esc(c.company)}` : ""}<br>Phone: ${esc(c.phone)}<br>Email: ${esc(c.email)}<br>GSTIN: ${esc(c.gstin || "-")}</p>
<p><b>Billing:</b> ${esc(addressText(c.billing))}<br><b>Shipping:</b> ${esc(addressText(c.shipping))}</p>
<p><b>Notes:</b> ${esc(c.notes || "-")}</p>
<table border="1" cellpadding="6" cellspacing="0"><tr><th>Item</th><th>Qty</th><th>Unit (excl. GST)</th><th>GST</th><th>Line (excl. GST)</th></tr>${rows}</table>
<p>Subtotal: ${inr(order.subtotal)}<br>GST: ${inr(order.gst)}<br><b>Total: ${inr(order.total)}</b> (logistics extra, to be confirmed on call)</p>
<p>Customer was shown bank details: ${esc(BANK_DETAILS.accountName)}, ${esc(BANK_DETAILS.bankName)}, A/c ${esc(BANK_DETAILS.accountNumber)}, IFSC ${esc(BANK_DETAILS.ifsc)}.</p>
<p>${esc(ORDER_CONFIRM_TEXT)}</p>`;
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
    const res = await send([ORDER_EMAIL_TO], `New Pulse Pantry order ${order.orderId} — ${c.name}${c.company ? ` (${c.company})` : ""} — ${inr(order.total)}`, html);
    const body = await res.text();
    if (!res.ok) {
      console.error("Resend error", res.status, body);
      return { ok: false as const };
    }
    let emailId: string | undefined;
    try { emailId = JSON.parse(body).id; } catch { /* ignore */ }
    // No customer copy until ORDER_FROM_EMAIL is set to a verified domain.
    // Until then, mail is sent only to info@kitchenpulse.in from onboarding@resend.dev.
    if (process.env.ORDER_FROM_EMAIL) {
      await send([c.email], `Your Pulse Pantry order ${order.orderId}`, html).catch(() => undefined);
    }
    return { ok: true as const, emailId };
  } catch (e) {
    console.error("Order email failed", e);
    return { ok: false };
  }
}

export async function POST(req: Request) {
  let body: OrderRequest;
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request");
  }
  const name = str(body.name, 120);
  const phone = str(body.phone, 20).replace(/[\s-]/g, "");
  const email = str(body.email, 160);
  const gstin = str(body.gstin, 15).toUpperCase();
  if (!name) return bad("Name is required");
  if (!/^(\+?91)?[6-9][0-9]{9}$/.test(phone)) return bad("Enter a valid Indian mobile number");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Enter a valid email");
  if (gstin && !GSTIN_RE.test(gstin)) return bad("GSTIN format is invalid");
  const billing = addr(body.billing);
  if (!billing) return bad("Complete the billing address (6-digit pincode)");
  const shipping = body.sameAsBilling ? billing : addr(body.shipping);
  if (!shipping) return bad("Complete the shipping address (6-digit pincode)");
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 200) return bad("Cart is empty");

  const lines: OrderLine[] = [];
  for (const it of body.items) {
    const p = getProduct(str(it?.slug, 300));
    const qty = Math.floor(Number(it?.qty));
    if (!p || !(qty >= 1 && qty <= 9999)) return bad("A cart item is no longer available. Please refresh your cart.");
    if (isQuoteOnly(p) || p.price == null) return bad(`${p.name} is quoted to order and cannot be checked out online.`);
    const v = it.variantId ? p.variants.find((x) => x.id === it.variantId) : p.variants.length === 1 ? p.variants[0] : undefined;
    if (it.variantId && !v) return bad(`An option for ${p.name} is no longer available.`);
    const price = v?.price ?? p.price;
    if (price == null) return bad(`${p.name} is quoted to order and cannot be checked out online.`);
    const lineTotal = price * qty;
    lines.push({
      slug: p.slug,
      name: p.name,
      variantName: v && p.variants.length > 1 ? v.name : null,
      sku: v?.sku ?? p.sku,
      qty,
      price,
      gstRate: p.gstRate,
      lineTotal,
      gst: Math.round(lineTotal * (p.gstRate / 100)),
    });
  }
  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  const gst = lines.reduce((a, l) => a + l.gst, 0);
  const order: OrderResult = {
    orderId: makeId(),
    createdAt: new Date().toISOString(),
    customer: {
      name,
      company: str(body.company, 160),
      phone,
      email,
      gstin,
      billing,
      shipping,
      sameAsBilling: !!body.sameAsBilling,
      notes: str(body.notes, 2000),
    },
    lines,
    subtotal,
    gst,
    total: subtotal + gst,
    emailed: false,
  };
  const sent = await sendEmail(order);
  order.emailed = sent.ok;
  if (sent.emailId) order.emailId = sent.emailId;
  // Backup record in the Vercel function logs.
  console.log("KP_ORDER", JSON.stringify(order));
  return NextResponse.json(order);
}
