/**
 * Kitchen Pulse e-store configuration.
 * Bank details shown on the order confirmation page and in order emails.
 */
export const BANK_DETAILS = {
  accountName: "Kitchen Pulse LLP",
  bankName: "Kotak Mahindra Bank",
  accountType: "Current",
  accountNumber: "6550788139",
  ifsc: "KKBK0001472",
} as const;

export const BUSINESS_DETAILS = {
  legalName: "Kitchen Pulse LLP",
  brandName: "The Pulse Pantry by Kitchen Pulse",
  gstin: "27ABDFK4625P1ZV",
  address:
    "Flat No. 106, 1st Floor, Sai Kiran, Plot No. 40, Sector 21, Kamothe, Panvel, Raigad, Maharashtra 410206",
  email: "info@kitchenpulse.in",
  phone: "+91 90827 36776",
  supportUrl: "https://kitchenpulse.in/support",
} as const;

export const ORDER_EMAIL_TO = "info@kitchenpulse.in";
export const SHOP_WHATSAPP_NUMBER = "919082736776";
export const ORDER_CONFIRM_TEXT =
  "Our team will call you to confirm the order and logistics cost. Delivery usually takes 3–5 days in metro cities and 5–7 days in other cities after dispatch confirmation. Express delivery options are available on request. Contact us on WhatsApp at +91 90827 36776 for an express delivery quote.";
export const ONLINE_ORDER_CONFIRM_TEXT =
  "Your payment is confirmed. Delivery usually takes 3–5 days in metro cities and 5–7 days in other cities after dispatch confirmation. Express delivery options are available on request. Contact us on WhatsApp at +91 90827 36776 for an express delivery quote.";
export const SHOP_PAGE_SIZE = 24;

/**
 * Delivery charge bands per line item, based on unit price × quantity (excl. GST).
 * Rounded to whole rupees. Configured in one place for cart, checkout, Razorpay orders,
 * and Product JSON-LD shippingDetails.
 */
export type DeliveryChargeBand = {
  /** Exclusive upper bound in INR, or null for the highest open-ended band. */
  maxExclusive: number | null;
  /** Inclusive upper bound in INR when used instead of maxExclusive. */
  maxInclusive?: number;
  /** Fraction of line amount (e.g. 0.15 = 15%). */
  rate: number;
  /** Minimum charge in INR for this band (0 if none). */
  minCharge: number;
  label: string;
};

export const DELIVERY_CHARGE_BANDS: readonly DeliveryChargeBand[] = [
  { maxExclusive: 10000, rate: 0.15, minCharge: 500, label: "Under ₹10,000: 15% (min ₹500 per item)" },
  { maxExclusive: null, maxInclusive: 30000, rate: 0.1, minCharge: 0, label: "₹10,000 – ₹30,000: 10%" },
  { maxExclusive: null, rate: 0.05, minCharge: 0, label: "Above ₹30,000: 5%" },
] as const;

export const DELIVERY_NOTE_SHORT = "3–5 days in metros, 5–7 days elsewhere · Express available";
export const RETURNS_ALLOWED = false;

/**
 * Feature flag helpers for Razorpay online ordering.
 * Production stays 100% unchanged unless NEXT_PUBLIC_ONLINE_ORDERS=1 AND Razorpay keys are set.
 * Preview builds (e.g. Netlify deploy previews) can set NEXT_PUBLIC_ONLINE_ORDERS=1 and
 * NEXT_PUBLIC_ONLINE_ORDERS_PREVIEW=1 to preview the UI without live keys.
 */
export function isOnlineOrdersFlagOn(): boolean {
  return process.env.NEXT_PUBLIC_ONLINE_ORDERS === "1";
}

export function isRazorpayEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_ONLINE_ORDERS === "1" &&
    Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim())
  );
}

export function isOnlineOrdersUiEnabled(): boolean {
  return (
    isRazorpayEnabled() ||
    (process.env.NEXT_PUBLIC_ONLINE_ORDERS === "1" &&
      process.env.NEXT_PUBLIC_ONLINE_ORDERS_PREVIEW === "1")
  );
}

export function isRazorpayServerConfigured(): boolean {
  return (
    process.env.NEXT_PUBLIC_ONLINE_ORDERS === "1" &&
    Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim())
  );
}

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

/** Public name of the e-store. Product schema brand/seller stay "Kitchen Pulse". */
export const STORE_NAME = "The Pulse Pantry";
export const STORE_NAME_BY = "The Pulse Pantry by Kitchen Pulse";
export const STORE_SUBLINE = "Commercial kitchen equipment store by Kitchen Pulse";
export const STORE_META_TITLE = "The Pulse Pantry – Commercial Kitchen Equipment Store by Kitchen Pulse";
export const STORE_META_DESCRIPTION =
  "Buy commercial kitchen equipment, refrigeration and hotel supplies online from The Pulse Pantry by Kitchen Pulse. GST invoice, pan-India delivery.";
export const STORE_FROM_EMAIL = "The Pulse Pantry by Kitchen Pulse <onboarding@resend.dev>";

export const STORE_PRODUCT_COUNT = 2260;
export const STORE_PRODUCT_COUNT_LABEL = "2,200+";
export const SHIPS_ON_ORDER_NOTE = "Ships on order, dispatch time confirmed on call";
/** Shown on fabricated / made-to-order products that have no listed price. */
export const FABRICATED_COPY = "Ping us for the price.";
export const FABRICATED_SIZE_NOTE = "Sizes are made to order.";

export const SHOP_TEL_HREF = "tel:+919082736776";
export const SHOP_PHONE_DISPLAY = "+91 90827 36776";
export const BULK_COPY = "For custom fabricated items or bulk orders, get a quote.";
export const BULK_CART_COPY = BULK_COPY;

export function shopQuoteWhatsAppUrl(message: string) {
  return `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const SHOP_QUOTE_MESSAGE =
  "Hi Kitchen Pulse, I'd like a quote for custom fabricated items / a bulk order.";

export function productQuoteMessage(name: string, url: string) {
  return `Hi Kitchen Pulse, I'd like a quote for ${name} (${url}).`;
}

export function listingQuoteMessage(name: string) {
  return `Hi Kitchen Pulse, I'd like a quote for ${name} products.`;
}

export function cityEquipmentQuoteMessage(city: string) {
  return `Hi Kitchen Pulse, I'd like a quote for commercial kitchen equipment in ${city}.`;
}

export function cartQuoteMessage(items: { qty: number; name: string; variantName?: string | null }[]) {
  if (!items.length) return SHOP_QUOTE_MESSAGE;
  const lines = items.slice(0, 8).map((i) => {
    const v = i.variantName ? ` (${i.variantName})` : "";
    return `${i.qty} × ${i.name}${v}`;
  });
  const more = items.length > 8 ? `, +${items.length - 8} more` : "";
  return `Hi Kitchen Pulse, I'd like a quote for ${lines.join(", ")}${more}.`;
}

export const SHOP_PRICE_MATCH_MESSAGE =
  "Hi Kitchen Pulse, I have a quotation for equipment and would like a price match.";

export function productPriceMatchMessage(name: string, url: string) {
  return `Hi Kitchen Pulse, I have a quotation for ${name} (${url}) and would like a price match.`;
}

/** @deprecated Use the specific quote-message helpers above. */
export function bulkQuoteMessage(subject: string) {
  return `Hi Kitchen Pulse, I'd like a quote for ${subject}.`;
}

/** Pulse Pantry monogram used in the store header, shop favicons, and Store/Organization schema. */
export const STORE_LOGO_PATH = "/shop/pp-icon-512.png";
export const STORE_LOGO_URL = "https://kitchenpulse.in/shop/pp-icon-512.png";
