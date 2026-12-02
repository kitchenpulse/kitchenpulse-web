export type ShopVariant = {
  id: string;
  name: string;
  sku: string | null;
  price: number; // Kitchen Pulse price, excl. GST
  mrp: number | null; // Kitchen Pulse list price, excl. GST
  attributes: Record<string, string>;
  image: string | null;
};

export type ShopProduct = {
  slug: string;
  name: string;
  brand: string;
  ownBrand: boolean;
  category: string; // primary category slug: used for the URL trail, breadcrumbs and schema
  categories?: string[]; // secondary category slugs: also listed on those category pages and filters
  sku: string | null;
  model: string | null;
  price: number; // excl. GST
  mrp: number | null; // excl. GST
  gstRate: number; // percent; prices exclude GST
  inStock: boolean;
  images: string[];
  short: string;
  descriptionHtml: string;
  specs: { name: string; value: string }[];
  variants: ShopVariant[];
};

export type ShopCategory = {
  slug: string;
  name: string;
  parent: string | null; // parent slug
  image: string | null;
  count: number; // products incl. descendants
};
