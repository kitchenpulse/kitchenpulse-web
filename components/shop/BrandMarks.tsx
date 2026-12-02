import Link from "next/link";
import { SHOP_TOP_BRANDS, brandToSlug } from "@/lib/shop/storefront";
import { playfair } from "./styles";

const MARK: Record<string, string> = {
  Sirman: "tracking-[0.18em] uppercase",
  Hoshizaki: "tracking-tight",
  Unox: "tracking-[0.28em] uppercase",
  "Robot Coupe": "italic",
  Electrolux: "tracking-[0.08em] uppercase text-[0.92em]",
  Celfrost: "tracking-[0.14em] uppercase",
  "Mukunda Foods": "italic",
  Vitamix: "tracking-[0.16em] uppercase",
  Spar: "tracking-[0.32em] uppercase",
  Voltas: "tracking-[0.22em] uppercase",
  Arcoroc: "italic tracking-wide",
};

export default function BrandMarks() {
  return (
    <section className="mt-16">
      <h2 className="mb-5 text-2xl font-black tracking-tight text-[#171614] md:text-3xl" style={playfair}>
        Top brands
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {SHOP_TOP_BRANDS.map((name) => (
          <Link
            key={name}
            href={`/shop/brand/${brandToSlug(name)}`}
            className="flex min-h-[88px] items-center justify-center rounded-sm border border-[#e8e0d4] bg-white px-3 py-4 text-center no-underline transition-colors hover:border-[#171614]"
          >
            <span className={`text-lg font-semibold text-[#171614] ${MARK[name] ?? ""}`} style={playfair}>
              {name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
