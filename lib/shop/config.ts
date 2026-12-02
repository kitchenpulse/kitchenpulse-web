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

export const ORDER_EMAIL_TO = "info@kitchenpulse.in";
export const SHOP_WHATSAPP_NUMBER = "919167636653";
export const ORDER_CONFIRM_TEXT =
  "Our team will call you to confirm the order and logistics cost.";
export const SHOP_PAGE_SIZE = 24;

/** Public name of the e-store. Product schema brand/seller stay "Kitchen Pulse". */
export const STORE_NAME = "The Pulse Pantry";
export const STORE_NAME_BY = "The Pulse Pantry by Kitchen Pulse";
export const STORE_SUBLINE = "Equipment and smallware store by Kitchen Pulse";
export const STORE_META_TITLE = "The Pulse Pantry – Equipment & Smallware Store by Kitchen Pulse";
export const STORE_META_DESCRIPTION =
  "Buy commercial kitchen equipment, refrigeration, cookware, smallwares, tableware, packaging and hotel supplies online from The Pulse Pantry by Kitchen Pulse. GST invoice, pan-India delivery.";
export const STORE_FROM_EMAIL = "The Pulse Pantry by Kitchen Pulse <onboarding@resend.dev>";

export const STORE_PRODUCT_COUNT = 3511;
export const STORE_PRODUCT_COUNT_LABEL = "3,500+";
export const SHIPS_ON_ORDER_NOTE = "Ships on order, dispatch time confirmed on call";
/** Shown on fabricated / made-to-order products that have no listed price. */
export const FABRICATED_COPY = "Ping us for the price.";
export const FABRICATED_SIZE_NOTE = "Sizes are made to order.";


export const SHOP_TEL_HREF = "tel:+919167636653";
export const SHOP_PHONE_DISPLAY = "+91 91676 36653";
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
