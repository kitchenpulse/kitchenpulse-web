// Picks the priority products that get original copy (see generate-product-copy.mjs).
import fs from "node:fs";
const a = JSON.parse(fs.readFileSync(new URL("../data/shop/products.json", import.meta.url)));
const c = JSON.parse(fs.readFileSync(new URL("../data/shop/categories.json", import.meta.url)));
const byS = Object.fromEntries(c.map((x) => [x.slug, x]));
export const pathOf = (s) => { let x = byS[s]; const p = []; while (x) { p.unshift(x.slug); x = byS[x.parent]; } return p; };
// department -> [subcategory slugs, quota]
export const DEPARTMENTS = {
  "Refrigeration": [["reach-in-refrigerators-freezers", 8], ["undercounter-refrigerators", 6], ["blast-chillers-cold-rooms", 8], ["prep-refrigerated-counters", 5], ["bar-beverage-refrigeration", 4], ["display-merchandising-refrigeration", 5], ["chest-freezers", 3]],
  "Ice machines": [["ice-machines-water-coolers", 14]],
  "Ovens": [["all-types-of-oven", 24]],
  "Cooking": [["cooking-equipments", 12], ["bulk-cooking", 2]],
  "Fryers": [["fryers", 9]],
  "Bakery": [["bakery-dough-equipment", 14]],
  "Food prep": [["food-preparation-machines", 16]],
  "Beverage": [["beverage-bar-coffee-equipment", 17]],
  "Dishwashing": [["dishwashers-glasswashers", 12]],
  "Holding": [["display-heating-equipment", 14]],
};
const MAX_PER_BRAND = 3;
// Search Console (last 3 months): queries with impressions at positions 25-57. Products matching
// these go to the front of their department's queue (then by price), with their own brand cap.
export const BOOST = {
  "Ovens": [/convection/i, /combi/i, /deck/i],
  "Refrigeration": [/blast/i],
  "Ice machines": [/ice (cube )?machine|ice maker|flake/i],
  "Dishwashing": [/hood/i, /glass ?washer/i],
  "Bakery": [/planetary/i],
  "Food prep": [/vegetable cutter|veg.*cutter|planetary/i],
  "Beverage": [/blender/i],
  "Holding": [/bain/i, /holding cabinet|hot holding|hot cupboard/i],
};
const BOOST_PER_PATTERN = 4;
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
      // boosted products first: up to BOOST_PER_PATTERN per search pattern, max 2 per brand per pattern
      for (const re of BOOST[dept] || []) {
        let k = 0;
        const pb = {};
        for (const p of pool) {
          if (n >= quota || k >= BOOST_PER_PATTERN) break;
          if (picked.has(p.slug) || !re.test(p.name) || (pb[p.brand] || 0) >= 2) continue;
          pb[p.brand] = (pb[p.brand] || 0) + 1;
          picked.set(p.slug, { p, dept, sub, boosted: true });
          k++; n++;
        }
      }
      for (const p of pool) {
        if (picked.has(p.slug)) continue;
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
