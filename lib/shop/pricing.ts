import { DELIVERY_CHARGE_BANDS } from "./config";

/**
 * Compute delivery charge in whole INR for one line item based on its ex-GST line amount
 * (unit price × quantity), using DELIVERY_CHARGE_BANDS from lib/shop/config.ts:
 * - under ₹10,000: 15% of line amount, minimum ₹500
 * - ₹10,000 to ₹30,000 (inclusive): 10% of line amount
 * - above ₹30,000: 5% of line amount
 */
export function lineDeliveryCharge(lineAmountExclGst: number): number {
  if (!Number.isFinite(lineAmountExclGst) || lineAmountExclGst <= 0) return 0;
  for (const band of DELIVERY_CHARGE_BANDS) {
    const matchesExclusive = band.maxExclusive !== null && lineAmountExclGst < band.maxExclusive;
    const matchesInclusive =
      band.maxExclusive === null &&
      band.maxInclusive !== undefined &&
      lineAmountExclGst <= band.maxInclusive;
    const matchesFallback = band.maxExclusive === null && band.maxInclusive === undefined;
    if (matchesExclusive || matchesInclusive || matchesFallback) {
      const pct = Math.round(lineAmountExclGst * band.rate);
      return Math.max(band.minCharge, pct);
    }
  }
  return 0;
}

/** Alias used by Product JSON-LD shippingDetails (single-unit customer price excl. GST). */
export function shippingRateInr(customerPrice: number): number {
  return lineDeliveryCharge(customerPrice);
}

export function computeCartPricing(
  items: { price: number; gstRate: number; qty: number }[],
  includeDelivery: boolean,
) {
  let subtotal = 0;
  let gst = 0;
  let deliveryCharge = 0;
  let count = 0;

  for (const i of items) {
    const lineAmount = i.price * i.qty;
    subtotal += lineAmount;
    gst += Math.round(lineAmount * (i.gstRate / 100));
    if (includeDelivery) {
      deliveryCharge += lineDeliveryCharge(lineAmount);
    }
    count += i.qty;
  }

  return {
    subtotal,
    gst,
    deliveryCharge,
    total: subtotal + gst + deliveryCharge,
    count,
  };
}
