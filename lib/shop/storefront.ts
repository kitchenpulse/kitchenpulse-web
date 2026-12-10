import { allProducts, getCategory } from "./data";
import type { ShopProduct } from "./types";

export const SHOP_CREAM = "#f6f1e8";

export const SHOP_DEPARTMENTS: { slug: string; label: string; image: string }[] = [
  {
    slug: "refrigeration",
    label: "Refrigeration",
    image: "/shop-img/hoshizaki-hrw-187ms4-upright-chiller-1720l-12-shelves-large-capacity/0.webp",
  },
  {
    slug: "all-types-of-oven",
    label: "Ovens",
    image: "/shop-img/unox-bakerlux-convection-oven-6trays-xefr-06eu-elrv/0.webp",
  },
  {
    slug: "cooking-equipments",
    label: "Cooking",
    image: "/shop-img/akasa-gp-2815-electric-griddle-plate-3600w-high-performance-stainless-steel/0.webp",
  },
  {
    slug: "fryers",
    label: "Fryers",
    image: "/shop-img/sirman-eldorado-8-electric-fryer-8-liter-capacity/0.webp",
  },
  {
    slug: "fabricated-products",
    label: "Fabricated products",
    image: "/shop-img/ss-work-table-cross-braced/0.webp",
  },
  {
    slug: "ice-machines-water-coolers",
    label: "Ice machines",
    image: "/shop-img/hoshizaki-im-130a-ice-cube-machine-100-126-kg-day-square-l-ice/0.webp",
  },
  {
    slug: "bakery-dough-equipment",
    label: "Bakery & dough",
    image: "/shop-img/spar-sp-25ma-planetary-mixer/0.webp",
  },
  {
    slug: "food-preparation-machines",
    label: "Food prep",
    image: "/shop-img/robot-coupe-efficient-cutter-mixer-for-professional-use-r2/0.webp",
  },
  {
    slug: "beverage-bar-coffee-equipment",
    label: "Beverage & bar",
    image: "/shop-img/vitamix-drink-machine-dm-2-speed-64oz-jar/0.webp",
  },
  {
    slug: "dishwashers-glasswashers",
    label: "Dishwashing",
    image: "/shop-img/celfrost-b20-glasswasher-30-racks-hr-compact-stainless-steel-design/0.webp",
  },
  {
    slug: "display-heating-equipment",
    label: "Holding & display",
    image: "/shop-img/mukunda-foods-chip-dump-warmx/0.webp",
  },
  {
    slug: "cookware-smallwares-tableware",
    label: "Cookware, Smallwares & Tableware",
    image: "/shop-img/avon-premium-tri-ply-frying-pan-24-cm-even-heating-durable-induction-safe/0.webp",
  },
  {
    slug: "food-packaging",
    label: "Packaging",
    image: "/shop-img/white-bagasse-3-compartment-square-meal-tray-with-lid-biodegradable-meal-tray/0.webp",
  },
  {
    slug: "hotel-supplies",
    label: "Hotel supplies",
    image: "/shop-img/walthr-ird-room-service-trolley-stainless-frame-1050-x-280-x-190-mm/0.webp",
  },
];

export const SHOP_TOP_BRANDS = [
  "Kitchen Pulse",
  "Sirman",
  "Hoshizaki",
  "Unox",
  "Robot Coupe",
  "Electrolux",
  "Celfrost",
  "Mukunda Foods",
  "Vitamix",
  "Spar",
  "Voltas",
  "Arcoroc",
  "Polair Opus",
  "Radax",
] as const;

/** Official brand marks for the storefront strip and brand pages. See public/brands/SOURCES.md. */
export const SHOP_BRAND_LOGOS: Record<(typeof SHOP_TOP_BRANDS)[number], string> = {
  "Kitchen Pulse": "/brands/kitchen-pulse.png",
  Sirman: "/brands/sirman.png",
  Hoshizaki: "/brands/hoshizaki.svg",
  Unox: "/brands/unox.png",
  "Robot Coupe": "/brands/robot-coupe.svg",
  Electrolux: "/brands/electrolux.svg",
  Celfrost: "/brands/celfrost.png",
  "Mukunda Foods": "/brands/mukunda-foods.png",
  Vitamix: "/brands/vitamix.svg",
  Spar: "/brands/spar.png",
  Voltas: "/brands/voltas.png",
  Arcoroc: "/brands/arcoroc.png",
  "Polair Opus": "/brands/polair-opus.png",
  Radax: "/brands/radax.png",
};

export function brandLogoSrc(name: string) {
  return SHOP_BRAND_LOGOS[name as keyof typeof SHOP_BRAND_LOGOS];
}

const POPULAR_SLUGS = [
  "hoshizaki-hrw-187ms4-upright-chiller-1720l-12-shelves-large-capacity",
  "robot-coupe-efficient-cutter-mixer-for-professional-use-r2",
  "vitamix-drink-machine-dm-2-speed-64oz-jar",
  "unox-bakerlux-convection-oven-6trays-xefr-06eu-elrv",
  "sirman-eldorado-8-electric-fryer-8-liter-capacity",
  "spar-sp-25ma-planetary-mixer",
  "celfrost-b20-glasswasher-30-racks-hr-compact-stainless-steel-design",
  "arcoroc-copa-glass-cocktail-serving-24-pc-carton",
];

export function brandToSlug(brand: string) {
  return brand
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function allBrands(): { name: string; slug: string; count: number }[] {
  const counts = new Map<string, { name: string; count: number }>();
  for (const p of allProducts()) {
    const slug = brandToSlug(p.brand);
    const cur = counts.get(slug);
    if (cur) cur.count += 1;
    else counts.set(slug, { name: p.brand, count: 1 });
  }
  return [...counts.entries()]
    .map(([slug, v]) => ({ slug, name: v.name, count: v.count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getBrandBySlug(slug: string) {
  return allBrands().find((b) => b.slug === slug);
}

function bySlug(slugs: string[]): ShopProduct[] {
  const map = new Map(allProducts().map((p) => [p.slug, p]));
  return slugs.map((s) => map.get(s)).filter((p): p is ShopProduct => Boolean(p));
}

export function popularProducts(limit = 8): ShopProduct[] {
  const picked = bySlug(POPULAR_SLUGS).filter((p) => p.images.length > 0);
  if (picked.length >= limit) return picked.slice(0, limit);
  const have = new Set(picked.map((p) => p.slug));
  for (const p of allProducts()) {
    if (picked.length >= limit) break;
    if (have.has(p.slug) || !p.inStock || p.images.length === 0) continue;
    picked.push(p);
    have.add(p.slug);
  }
  return picked;
}

export function newArrivalProducts(limit = 8): ShopProduct[] {
  const mukunda = allProducts().filter(
    (p) => p.brand === "Mukunda Foods" && p.images.length > 0,
  );
  const out = mukunda.slice(0, limit);
  if (out.length >= limit) return out;
  const have = new Set(out.map((p) => p.slug));
  for (const p of allProducts()) {
    if (out.length >= limit) break;
    if (have.has(p.slug) || !p.inStock || p.images.length === 0) continue;
    out.push(p);
    have.add(p.slug);
  }
  return out;
}

export function departmentCount(slug: string) {
  return getCategory(slug)?.count ?? 0;
}

export function isShopListingQuery(query: {
  q?: string;
  brand?: string;
  sort?: string;
  stock?: string;
  min?: string;
  max?: string;
  page?: string;
}) {
  return Boolean(query.q || query.brand || query.sort || query.stock || query.min || query.max || query.page);
}
