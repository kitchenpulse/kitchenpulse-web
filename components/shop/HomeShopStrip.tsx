import ShopImage from "./ShopImage";
import Link from "next/link";
import { getCategory } from "@/lib/shop/data";
import { BULK_COPY, SHOP_QUOTE_MESSAGE, STORE_PRODUCT_COUNT_LABEL } from "@/lib/shop/config";
import { PulsePantryMark, PulsePantrySubline } from "./PulsePantryMark";
import BulkDiscountCallout from "./BulkDiscountCallout";

const TILES = [
  {
    slug: "refrigeration",
    label: "Refrigeration",
    href: "/shop/category/refrigeration",
    image: "/shop-img/hoshizaki-hrw-187ms4-upright-chiller-1720l-12-shelves-large-capacity/0.webp",
  },
  {
    slug: "cooking-equipments",
    label: "Cooking",
    href: "/shop/category/cooking-equipments",
    image: "/shop-img/akasa-gp-2815-electric-griddle-plate-3600w-high-performance-stainless-steel/0.webp",
  },
  {
    slug: "fryers",
    label: "Fryers",
    href: "/shop/category/fryers",
    image: "/shop-img/sirman-eldorado-8-electric-fryer-8-liter-capacity/0.webp",
  },
  {
    slug: "cookware-smallwares-tableware",
    label: "Cookware, Smallwares & Tableware",
    href: "/shop/category/cookware-smallwares-tableware",
    image: "/shop-img/avon-premium-tri-ply-frying-pan-24-cm-even-heating-durable-induction-safe/0.webp",
  },
] as const;

export default function HomeShopStrip() {
  const tiles = TILES.map((t) => ({ ...t, count: getCategory(t.slug)?.count ?? 0 }));

  return (
    <section
      className="border-y border-[#171614]/10 bg-[#f2efe9] text-[#171614]"
      style={{ fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif" }}
      aria-labelledby="home-shop-heading"
    >
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-12 sm:py-16 lg:px-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <PulsePantryMark
              as="h2"
              id="home-shop-heading"
              className="text-[clamp(36px,5vw,64px)] font-black leading-[1.05] tracking-tight text-[#171614]"
            />
            <PulsePantrySubline className="mt-3 text-[15px] font-medium tracking-wide text-[#3f3a36]" />
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5c564e]">
              Need equipment only? Shop {STORE_PRODUCT_COUNT_LABEL} commercial
              kitchen products from the team that designs and builds your kitchen —
              browse prices and order online, or ask us to specify a full line as
              part of a fit-out.
            </p>
            <BulkDiscountCallout
              message={SHOP_QUOTE_MESSAGE}
              copy={BULK_COPY}
              tone="light"
              layout="line"
              className="mt-3 max-w-xl"
            />
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center justify-center bg-[#171614] px-7 text-[12px] font-medium uppercase tracking-[0.14em] text-[#f2efe9] no-underline transition-colors hover:bg-[#2a2724]"
          >
            Shop now
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((t) => (
            <Link
              key={t.slug}
              href={t.href}
              className="group overflow-hidden rounded-sm border border-[#171614]/12 bg-[#fff] no-underline transition-colors hover:border-[#171614]/40"
            >
              <div className="relative aspect-[4/3] bg-white">
                <ShopImage
                  src={t.image}
                  alt=""
                  sizes="(max-width: 639px) calc(50vw - 22px), (max-width: 1023px) calc(33vw - 24px), 240px"
                  loading="lazy"
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2 bg-[#f2efe9] px-3 py-3">
                <p className="text-sm font-medium text-[#171614] group-hover:text-[#0f766e]">{t.label}</p>
                {t.count > 0 && (
                  <p className="text-[11px] text-[#6e6860]">{t.count.toLocaleString("en-IN")}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
