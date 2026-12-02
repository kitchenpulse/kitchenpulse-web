import Link from "next/link";
import { getCategory } from "@/lib/shop/data";
import { ctaSecondaryClass } from "@/components/ui/CtaButtons";
import { playfair } from "@/components/shop/styles";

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
    image: "/shop-img/akasa-df-8l-dbl-dual-tank-8l-electric-deep-fryer-3600w-large-capacity-stainless-steel-fryer/0.webp",
  },
  {
    slug: "smallwares",
    label: "Smallwares",
    href: "/shop/category/smallwares",
    image: "/shop-img/avon-24cm-tri-ply-non-stick-saucier-chef-pan-2-7l-capacity/0.webp",
  },
  {
    slug: "tableware",
    label: "Tableware",
    href: "/shop/category/tableware",
    image: "/shop-img/arcoroc-broadway-coupe-cocktail-glass-25-cl-carton-of-12-pc/0.webp",
  },
] as const;

export default function HomeShopStrip() {
  const total = 3500;
  const tiles = TILES.map((t) => ({ ...t, count: getCategory(t.slug)?.count ?? 0 }));

  return (
    <section
      className="border-y border-white/[0.10] bg-[#171614]"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
      aria-labelledby="home-shop-heading"
    >
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-12 sm:py-16 lg:px-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
              Equipment store
            </p>
            <h2
              id="home-shop-heading"
              className="text-[clamp(26px,3vw,36px)] font-black leading-tight tracking-tight text-[#f2efe9]"
              style={playfair}
            >
              Need equipment only? Shop {total.toLocaleString("en-IN")}+ commercial kitchen products
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b0aaa2]">
              From the team that designs and builds your kitchen — browse prices and order
              online, or ask us to specify a full line as part of a fit-out.
            </p>
          </div>
          <Link href="/shop" className={ctaSecondaryClass}>
            Browse the store
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((t) => (
            <Link
              key={t.slug}
              href={t.href}
              className="group overflow-hidden rounded-sm border border-white/10 bg-[#0f0e0d] no-underline transition-colors hover:border-orange-500/50"
            >
              <div className="aspect-[4/3] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={t.image}
                  alt=""
                  className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2 px-3 py-3">
                <p className="text-sm font-medium text-[#f2efe9] group-hover:text-orange-400">{t.label}</p>
                {t.count > 0 && (
                  <p className="text-[11px] text-[#8c8680]">{t.count.toLocaleString("en-IN")}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
