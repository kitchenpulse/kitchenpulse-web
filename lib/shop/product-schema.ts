import { isQuoteOnly, type ShopProduct } from "./types";
import { shippingRateInr } from "./pricing";

export { shippingRateInr };

const SITE = "https://kitchenpulse.in";

/**
 * Store terms confirmed by Shubham: no returns; delivery usually takes 3–5 days in metro cities and 5–7 days in other cities.
 * Delivery charge bands are computed by shippingRateInr() in lib/shop/pricing.ts.
 */
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "IN",
  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  merchantReturnLink: `${SITE}/refund-policy`,
} as const;

const shippingDetails = (customerPrice: number) => ({
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: shippingRateInr(customerPrice), currency: "INR" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" },
  },
});

const absoluteUrl = (src: string) =>
  /^https?:\/\//i.test(src) ? src : `${SITE}${src.startsWith("/") ? "" : "/"}${src}`;

/**
 * Google requires sku to contain no whitespace. Only the structured-data value is changed:
 * runs of whitespace become a single hyphen (after decoding literal HTML entities).
 */
export function schemaSku(sku: string | null | undefined): string | undefined {
  if (!sku) return undefined;
  const decoded = sku
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
  const cleaned = decoded.trim().replace(/\s+/g, "-");
  return cleaned || undefined;
}

/** Real product photos: the product gallery, or (when empty) the variant photos shown in the buy box. */
export function productImages(p: ShopProduct): string[] {
  const src = p.images.length
    ? p.images
    : p.variants.map((v) => v.image).filter((i): i is string => Boolean(i));
  return [...new Set(src.map(absoluteUrl))];
}

/**
 * Product JSON-LD for a shop product page, or null when the page cannot carry valid
 * Product markup without invented data (quote-only products or products with no real photo).
 */
export function productJsonLd(
  p: ShopProduct,
  category: string | string[],
): Record<string, unknown> | null {
  if (isQuoteOnly(p) || p.price == null) return null;
  const images = productImages(p);
  if (!images.length) return null;

  const url = `${SITE}/shop/${p.slug}`;
  const multi = p.variants.length > 1;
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
  const offers = multi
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
