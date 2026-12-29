import { getProduct } from "./data";
import { isQuoteOnly } from "./types";
import { lineDeliveryCharge } from "./pricing";
import { GSTIN_RE, type Address, type OrderLine, type OrderRequest } from "./order";

function str(v: unknown, max = 300) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function parseAddr(v: unknown): Address | null {
  const a = (v ?? {}) as Record<string, unknown>;
  const out: Address = {
    line1: str(a.line1),
    line2: str(a.line2),
    city: str(a.city, 100),
    state: str(a.state, 100),
    pincode: str(a.pincode, 10),
  };
  if (!out.line1 || !out.city || !out.state || !/^[1-9][0-9]{5}$/.test(out.pincode)) return null;
  return out;
}

export type ValidatedOrderPayload =
  | { ok: false; error: string }
  | {
      ok: true;
      customer: Omit<OrderRequest, "items">;
      lines: OrderLine[];
      subtotal: number;
      gst: number;
      deliveryCharge: number;
      total: number;
    };

/**
 * Validates customer fields and recomputes every unit price, GST, and delivery charge
 * directly from data/shop/products.json. Client prices are never accepted.
 */
export function validateAndPriceOrder(
  body: OrderRequest,
  options: { includeDelivery: boolean },
): ValidatedOrderPayload {
  const name = str(body.name, 120);
  const phone = str(body.phone, 20).replace(/[\s-]/g, "");
  const email = str(body.email, 160);
  const gstin = str(body.gstin, 15).toUpperCase();

  if (!name) return { ok: false, error: "Name is required" };
  if (!/^(\+?91)?[6-9][0-9]{9}$/.test(phone)) return { ok: false, error: "Enter a valid Indian mobile number" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email" };
  if (gstin && !GSTIN_RE.test(gstin)) return { ok: false, error: "GSTIN format is invalid" };

  const billing = parseAddr(body.billing);
  if (!billing) return { ok: false, error: "Complete the billing address (6-digit pincode)" };
  const shipping = body.sameAsBilling ? billing : parseAddr(body.shipping);
  if (!shipping) return { ok: false, error: "Complete the shipping address (6-digit pincode)" };

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 200) {
    return { ok: false, error: "Cart is empty" };
  }

  const lines: OrderLine[] = [];
  for (const it of body.items) {
    const p = getProduct(str(it?.slug, 300));
    const qty = Math.floor(Number(it?.qty));
    if (!p || !(qty >= 1 && qty <= 9999)) {
      return { ok: false, error: "A cart item is no longer available. Please refresh your cart." };
    }
    if (isQuoteOnly(p) || p.price == null) {
      return { ok: false, error: `${p.name} is quoted to order and cannot be checked out online.` };
    }
    const v = it.variantId
      ? p.variants.find((x) => x.id === it.variantId)
      : p.variants.length === 1
        ? p.variants[0]
        : undefined;
    if (it.variantId && !v) {
      return { ok: false, error: `An option for ${p.name} is no longer available.` };
    }
    const price = v?.price ?? p.price;
    if (price == null) {
      return { ok: false, error: `${p.name} is quoted to order and cannot be checked out online.` };
    }
    const lineTotal = price * qty;
    const gst = Math.round(lineTotal * (p.gstRate / 100));
    const deliveryCharge = options.includeDelivery ? lineDeliveryCharge(lineTotal) : 0;
    lines.push({
      slug: p.slug,
      name: p.name,
      variantName: v && p.variants.length > 1 ? v.name : null,
      sku: v?.sku ?? p.sku,
      qty,
      price,
      gstRate: p.gstRate,
      lineTotal,
      gst,
      ...(options.includeDelivery ? { deliveryCharge } : {}),
    });
  }

  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  const gst = lines.reduce((a, l) => a + l.gst, 0);
  const deliveryCharge = options.includeDelivery
    ? lines.reduce((a, l) => a + (l.deliveryCharge ?? 0), 0)
    : 0;

  return {
    ok: true,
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
    deliveryCharge,
    total: subtotal + gst + deliveryCharge,
  };
}
