// Picks the priority products that get original copy (see generate-product-copy.mjs).
import fs from "node:fs";
const a = JSON.parse(fs.readFileSync(new URL("../data/shop/products.json", import.meta.url)));
const c = JSON.parse(fs.readFileSync(new URL("../data/shop/categories.json", import.meta.url)));
const byS = Object.fromEntries(c.map((x) => [x.slug, x]));
export const pathOf = (s) => { let x = byS[s]; const p = []; while (x) { p.unshift(x.slug); x = byS[x.parent]; } return p; };
// department -> [subcategory slugs, quota]
export const DEPARTMENTS = {
  "Refrigeration": [["reach-in-refrigerators-freezers", 8], ["undercounter-refrigerators", 6], ["blast-chillers-cold-rooms", 4], ["prep-refrigerated-counters", 5], ["bar-beverage-refrigeration", 4], ["display-merchandising-refrigeration", 5], ["chest-freezers", 3]],
  "Ice machines": [["ice-machines-water-coolers", 12]],
  "Ovens": [["all-types-of-oven", 18]],
  "Cooking": [["cooking-equipments", 14], ["bulk-cooking", 2]],
  "Fryers": [["fryers", 10]],
  "Bakery": [["bakery-dough-equipment", 12]],
  "Food prep": [["food-preparation-machines", 14]],
  "Beverage": [["beverage-bar-coffee-equipment", 15]],
  "Dishwashing": [["dishwashers-glasswashers", 10]],
  "Holding": [["display-heating-equipment", 10]],
};
const MAX_PER_BRAND = 3;
// lab / niche items that are not core commercial kitchen equipment
const EXCLUDE = /evaporator|distillation|girovap|vacuum pump/i;
const meaningful = (p) => p.specs.filter((s) => s.value && !/^(--?|n\/?a|na|-|nil)$/i.test(String(s.value).trim())).length;
export function selectProducts() {
  const picked = new Map();
  for (const p of a) if (p.brand === "Polair Opus" || p.brand === "Radax") picked.set(p.slug, { p, dept: p.brand === "Radax" ? "Ovens" : "Refrigeration", featured: true });
  for (const [dept, subs] of Object.entries(DEPARTMENTS)) {
    for (const [sub, quota] of subs) {
      const pool = a
        .filter((p) => pathOf(p.category).includes(sub) && !picked.has(p.slug) && p.price && !p.quoteOnly && !EXCLUDE.test(p.name) && meaningful(p) >= 3)
        .sort((x, y) => y.price - x.price);
      const perBrand = {};
      let n = 0;
      for (const p of pool) {
        if (n >= quota) break;
        if ((perBrand[p.brand] || 0) >= MAX_PER_BRAND) continue;
        perBrand[p.brand] = (perBrand[p.brand] || 0) + 1;
        picked.set(p.slug, { p, dept, sub });
        n++;
      }
    }
  }
  return [...picked.values()];
}
if (process.argv[1] && process.argv[1].endsWith("product-copy-select.mjs")) {
  const sel = selectProducts();
  const by = {};
  sel.forEach((s) => (by[s.dept] = (by[s.dept] || 0) + 1));
  console.log(sel.length, by);
}
