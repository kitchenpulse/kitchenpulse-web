import { isQuoteOnly, type ShopProduct } from "./types";

const SITE = "https://kitchenpulse.in";

/**
 * Store terms confirmed by Shubham on 23 Dec 2026: no returns; shipping in 2 days
 * (read as delivery within 2 days of the order).
 *
 * Shipping charge rule from Shubham (23 Dec 2026), applied to the customer price (excl. GST,
 * the price shown on the page), rounded to whole rupees:
 * - below Rs 10,000: 15% of the price, minimum Rs 500
 * - Rs 10,000 to Rs 30,000 (inclusive): 10% of the price
 * - above Rs 30,000: 5% of the price
 * Multi-variant products use the lowest customer price (the 'from' price).
 */
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
} as const;

/** Shipping charge in whole INR for a customer price, per the rule above. */
export function shippingRateInr(customerPrice: number): number {
  if (customerPrice < 10000) return Math.max(500, Math.round(customerPrice * 0.15));
  if (customerPrice <= 30000) return Math.round(customerPrice * 0.1);
  return Math.round(customerPrice * 0.05);
}

const shippingDetails = (customerPrice: number) => ({
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: shippingRateInr(customerPrice), currency: "INR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 2, unitCode: "DAY" },
  },
});

const absoluteUrl = (src: string) => (/^https?:\/\//i.test(src) ? src : `${SITE}${src.startsWith("/") ? "" : "/"}${src}`);

/**
 * Google requires sku to contain no whitespace. Only the structured-data value is changed:
 * runs of whitespace become a single hyphen (after decoding literal HTML entities). The SKU shown on the page is untouched.
 */
export function schemaSku(sku: string | null | undefined): string | undefined {
  if (!sku) return undefined;
  // A few stored SKUs carry literal HTML entities (e.g. "TM &#8211; 10 H"); decode them in structured data only.
  const decoded = sku.replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).replace(/&amp;/g, "&");
  const cleaned = decoded.trim().replace(/\s+/g, "-");
  return cleaned || undefined;
}

/** Real product photos: the product gallery, or (when the gallery is empty) the variant photos shown in the buy box. */
export function productImages(p: ShopProduct): string[] {
  const src = p.images.length ? p.images : p.variants.map((v) => v.image).filter((i): i is string => Boolean(i));
  return [...new Set(src.map(absoluteUrl))];
}

/**
 * Product JSON-LD for a shop product page, or null when the page cannot carry valid
 * Product markup without invented data:
 * - quote-only products have no price, so they cannot have an offer (and there are no real reviews/ratings);
 * - products with no real photo cannot satisfy the merchant-listing image requirement.
 */
export function productJsonLd(p: ShopProduct, category: string | string[]): Record<string, unknown> | null {
  if (isQuoteOnly(p) || p.price == null) return null;
  const images = productImages(p);
  if (!images.length) return null;

  const url = `${SITE}/shop/${p.slug}`;
  const multi = p.variants.length > 1;
  // Lowest customer price shown: the "from" price for multi-variant products.
  const shippingBasis = multi ? Math.min(p.price, ...p.variants.map((v) => v.price)) : p.price;
  const availability = p.inStock ? "https://schema.org/InStock" : "https://schema.org/BackOrder";
  const common = {
    priceCurrency: "INR",
    availability,
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@type": "Organization", name: "Kitchen Pulse" },
    shippingDetails: shippingDetails(shippingBasis),
    hasMerchantReturnPolicy: RETURN_POLICY,
  };
  const offers =
    multi
      ? {
          "@type": "AggregateOffer",
          url,
          ...common,
          lowPrice: Math.min(...p.variants.map((v) => v.price)),
          highPrice: Math.max(...p.variants.map((v) => v.price)),
          offerCount: p.variants.length,
          offers: p.variants.map((v) => ({
            "@type": "Offer",
            url,
            name: v.name,
            sku: schemaSku(v.sku),
            price: v.price,
            priceCurrency: "INR",
            availability,
            itemCondition: "https://schema.org/NewCondition",
          })),
        }
      : {
          "@type": "Offer",
          url,
          price: p.price,
          ...common,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: p.price,
            priceCurrency: "INR",
            valueAddedTaxIncluded: false,
          },
        };

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: schemaSku(p.sku),
    mpn: p.model ?? undefined,
    brand: { "@type": "Brand", name: p.brand },
    image: images,
    description: p.short || p.name,
    category,
    offers,
  };
}
