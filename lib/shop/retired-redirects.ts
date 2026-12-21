import fs from "node:fs";
import path from "node:path";

// Redirects for shop URLs that were removed (merged categories, retired
// products and brands, duplicate product slugs). These used to live in
// next.config.ts redirects(), but after the Smallwares / Cookware / Tableware /
// Packaging removal there were 2,619 routes, over Vercel's 2,048 limit, so the
// production deploy failed. They are now handled inside the shop pages, which
// keeps the same permanent (308) redirects without using route slots.
// The JSON files are read from disk at runtime (see outputFileTracingIncludes).

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "shop", file), "utf8")) as T;
}

let categoryRedirects: Record<string, string | null> | null = null;
let retiredProducts: Set<string> | null = null;
let retiredBrands: Set<string> | null = null;
let productSlugRedirects: Record<string, string> | null = null;

/** Destination for a removed category slug, or undefined if the slug is not a removed category. */
export function retiredCategoryDestination(slug: string): string | undefined {
  if (!categoryRedirects) categoryRedirects = readJson<Record<string, string | null>>("category-redirects.json");
  const map = categoryRedirects;
  if (!Object.prototype.hasOwnProperty.call(map, slug)) return undefined;
  const to = map[slug];
  return to ? `/shop/category/${to}` : "/shop";
}

/** Destination for a removed product slug or a merged duplicate slug, or undefined. */
export function retiredProductDestination(slug: string): string | undefined {
  if (!retiredProducts) retiredProducts = new Set(readJson<string[]>("retired-products.json"));
  if (!productSlugRedirects) productSlugRedirects = readJson<Record<string, string>>("product-slug-redirects.json");
  if (retiredProducts.has(slug)) return "/shop";
  const to = productSlugRedirects[slug];
  return to ? `/shop/${to}` : undefined;
}

export function isRetiredBrand(slug: string): boolean {
  if (!retiredBrands) retiredBrands = new Set(readJson<string[]>("retired-brands.json"));
  return retiredBrands.has(slug);
}
