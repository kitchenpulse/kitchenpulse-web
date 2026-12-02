import fs from "node:fs";
import path from "node:path";
import type { ShopCategory, ShopProduct } from "./types";

type Store = {
  products: ShopProduct[];
  bySlug: Map<string, ShopProduct>;
  categories: ShopCategory[];
  catBySlug: Map<string, ShopCategory>;
  children: Map<string, ShopCategory[]>;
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
  const children = new Map<string, ShopCategory[]>();
  for (const c of categories) {
    const key = c.parent ?? "";
    if (!children.has(key)) children.set(key, []);
    children.get(key)!.push(c);
  }
  store = {
    products,
    bySlug: new Map(products.map((p) => [p.slug, p])),
    categories,
    catBySlug: new Map(categories.map((c) => [c.slug, c])),
    children,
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
  const out = new Set<string>([slug]);
  const stack = [slug];
  while (stack.length) {
    const s = stack.pop()!;
    for (const ch of load().children.get(s) ?? []) {
      if (!out.has(ch.slug)) {
        out.add(ch.slug);
        stack.push(ch.slug);
      }
    }
  }
  return out;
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
    list = list.filter((p) => cats.has(p.category));
  }
  if (query.q) {
    const terms = query.q.toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.sku ?? ""} ${p.model ?? ""} ${
        getCategory(p.category)?.name ?? ""
      }`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }
  const brandCounts = new Map<string, number>();
  for (const p of list) brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  if (query.brand) list = list.filter((p) => p.brand === query.brand);
  if (query.stock === "1") list = list.filter((p) => p.inStock);
  const min = Number(query.min);
  const max = Number(query.max);
  if (query.min && !Number.isNaN(min)) list = list.filter((p) => p.price >= min);
  if (query.max && !Number.isNaN(max)) list = list.filter((p) => p.price <= max);
  list = [...list];
  if (query.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (query.sort === "price-desc") list.sort((a, b) => b.price - a.price);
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
  };
}
