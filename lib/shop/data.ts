import fs from "node:fs";
import path from "node:path";
import type { ShopCategory, ShopCategoryCopy, ShopProduct } from "./types";

type Store = {
  products: ShopProduct[];
  bySlug: Map<string, ShopProduct>;
  categories: ShopCategory[];
  catBySlug: Map<string, ShopCategory>;
  children: Map<string, ShopCategory[]>;
  /** category slug -> slugs of itself and all descendants */
  descendants: Map<string, Set<string>>;
  categoryCopy: Record<string, ShopCategoryCopy>;
};

let store: Store | null = null;

function load(): Store {
  if (store) return store;
  const dir = path.join(process.cwd(), "data", "shop");
  const products: ShopProduct[] = JSON.parse(
    fs.readFileSync(path.join(dir, "products.json"), "utf8"),
  );
  const categories: ShopCategory[] = JSON.parse(
    fs.readFileSync(path.join(dir, "categories.json"), "utf8"),
  );
  const categoryCopy: Record<string, ShopCategoryCopy> = JSON.parse(
    fs.readFileSync(path.join(dir, "category-copy.json"), "utf8"),
  );
  const children = new Map<string, ShopCategory[]>();
  for (const c of categories) {
    const key = c.parent ?? "";
    if (!children.has(key)) children.set(key, []);
    children.get(key)!.push(c);
  }
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  // Counts are derived from the product data so they can never drift from the mapping:
  // a product counts once in its primary category, in each secondary category, and in
  // all of their ancestors.
  for (const c of categories) c.count = 0;
  for (const p of products) {
    const seen = new Set<string>();
    for (const slug of [p.category, ...(p.categories ?? [])]) {
      let c = catBySlug.get(slug);
      while (c && !seen.has(c.slug)) {
        seen.add(c.slug);
        c.count += 1;
        c = c.parent ? catBySlug.get(c.parent) : undefined;
      }
    }
  }
  const descendants = new Map<string, Set<string>>();
  const collect = (slug: string): Set<string> => {
    const cached = descendants.get(slug);
    if (cached) return cached;
    const out = new Set<string>([slug]);
    descendants.set(slug, out);
    for (const ch of children.get(slug) ?? []) for (const s of collect(ch.slug)) out.add(s);
    return out;
  };
  for (const c of categories) collect(c.slug);
  store = {
    products,
    bySlug: new Map(products.map((p) => [p.slug, p])),
    categories,
    catBySlug,
    children,
    descendants,
    categoryCopy,
  };
  return store;
}

export function allProducts() {
  return load().products;
}
export function getProduct(slug: string) {
  return load().bySlug.get(slug);
}
export function allCategories() {
  return load().categories;
}
export function getCategory(slug: string) {
  return load().catBySlug.get(slug);
}
export function getCategoryCopy(slug: string) {
  return load().categoryCopy[slug];
}
export function relatedProducts(product: ShopProduct, limit = 4): ShopProduct[] {
  return load()
    .products.filter((p) => p.slug !== product.slug && p.category === product.category)
    .sort((a, b) => Number(b.images.length > 0) - Number(a.images.length > 0) || Number(b.inStock) - Number(a.inStock))
    .slice(0, limit);
}
export function topCategories() {
  return (load().children.get("") ?? []).filter((c) => c.count > 0);
}
export function childCategories(slug: string) {
  return (load().children.get(slug) ?? []).filter((c) => c.count > 0);
}
export function categoryTrail(slug: string): ShopCategory[] {
  const trail: ShopCategory[] = [];
  let c = getCategory(slug);
  while (c) {
    trail.unshift(c);
    c = c.parent ? getCategory(c.parent) : undefined;
  }
  return trail;
}
function descendantSlugs(slug: string): Set<string> {
  return load().descendants.get(slug) ?? new Set([slug]);
}

/** Secondary categories of a product (excludes the primary and its ancestors). */
export function secondaryCategories(p: ShopProduct): ShopCategory[] {
  const primaryTrail = new Set(categoryTrail(p.category).map((c) => c.slug));
  return (p.categories ?? [])
    .filter((s) => !primaryTrail.has(s))
    .map((s) => getCategory(s))
    .filter((c): c is ShopCategory => Boolean(c));
}

/** True when the product is listed under the category: primary or secondary, or any descendant. */
export function inCategory(p: ShopProduct, slug: string): boolean {
  const cats = descendantSlugs(slug);
  return cats.has(p.category) || (p.categories ?? []).some((s) => cats.has(s));
}

export type ShopQuery = {
  category?: string;
  q?: string;
  brand?: string;
  sort?: string;
  stock?: string;
  min?: string;
  max?: string;
  page?: string;
};

export function queryProducts(query: ShopQuery, pageSize: number) {
  let list = allProducts();
  if (query.category) {
    const cats = descendantSlugs(query.category);
    list = list.filter((p) => cats.has(p.category) || (p.categories ?? []).some((s) => cats.has(s)));
  }
  if (query.q) {
    const terms = query.q.toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.sku ?? ""} ${p.model ?? ""} ${
        getCategory(p.category)?.name ?? ""
      } ${(p.categories ?? []).map((s) => getCategory(s)?.name ?? "").join(" ")}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }
  // Department facet for search results: each product counts once per department it is listed in.
  const deptCounts = new Map<string, number>();
  for (const p of list) {
    const tops = new Set<string>();
    for (const slug of [p.category, ...(p.categories ?? [])]) {
      const trail = categoryTrail(slug);
      if (trail[0]) tops.add(trail[0].slug);
    }
    for (const t of tops) deptCounts.set(t, (deptCounts.get(t) ?? 0) + 1);
  }
  const departments = [...deptCounts.entries()]
    .map(([slug, count]) => ({ slug, name: getCategory(slug)?.name ?? slug, count }))
    .sort((a, b) => b.count - a.count);
  const brandCounts = new Map<string, number>();
  for (const p of list) brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  if (query.brand) list = list.filter((p) => p.brand === query.brand);
  if (query.stock === "1") list = list.filter((p) => p.inStock);
  const min = Number(query.min);
  const max = Number(query.max);
  if (query.min && !Number.isNaN(min)) list = list.filter((p) => p.price != null && p.price >= min);
  if (query.max && !Number.isNaN(max)) list = list.filter((p) => p.price != null && p.price <= max);
  list = [...list];
  if (query.sort === "price-asc") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  else if (query.sort === "price-desc") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  else if (query.sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  else
    list.sort((a, b) => {
      const img = Number(b.images.length > 0) - Number(a.images.length > 0);
      if (img) return img;
      return Number(b.inStock) - Number(a.inStock);
    });
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, Number(query.page) || 1), pages);
  return {
    items: list.slice((page - 1) * pageSize, page * pageSize),
    total,
    page,
    pages,
    brands: [...brandCounts.entries()].sort((a, b) => b[1] - a[1]),
    departments,
  };
}
