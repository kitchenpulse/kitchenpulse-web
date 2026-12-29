export type ShopVariant = {
  id: string;
  name: string;
  sku: string | null;
  price: number; // Kitchen Pulse price, excl. GST
  mrp: number | null; // Kitchen Pulse list price, excl. GST
  attributes: Record<string, string>;
  image: string | null;
};

export type ShopFaq = { q: string; a: string };

export type ShopProduct = {
  slug: string;
  name: string;
  brand: string;
  ownBrand: boolean;
  category: string; // primary category slug: used for the URL trail, breadcrumbs and schema
  categories?: string[]; // secondary category slugs: also listed on those category pages and filters
  sku: string | null;
  model: string | null;
  price: number | null; // excl. GST; null when quoteOnly
  mrp: number | null; // excl. GST
  gstRate: number; // percent; prices exclude GST
  inStock: boolean;
  /** Made-to-order fabrication: no price, no add-to-cart, ping us for a quote. */
  quoteOnly?: boolean;
  /** Optional line shown under "Ping us for the price" (replaces the made-to-order size note). */
  quoteNote?: string;
  images: string[];
  short: string;
  descriptionHtml: string;
  specs: { name: string; value: string }[];
  variants: ShopVariant[];
  faqs?: ShopFaq[];
  seoTitle?: string;
  seoDescription?: string;
  imageAlt?: string;
};

export type ShopCategoryCopy = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  faqs: ShopFaq[];
};

export type ShopCategory = {
  slug: string;
  name: string;
  parent: string | null; // parent slug
  image: string | null;
  count: number; // products incl. descendants
};

export function isQuoteOnly(p: { quoteOnly?: boolean; price: number | null }): boolean {
  return Boolean(p.quoteOnly) || p.price == null;
}
