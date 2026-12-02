import Link from "next/link";
import { SHOP_TOP_BRANDS, brandToSlug } from "@/lib/shop/storefront";
import { BrandLogo } from "./BrandLogo";
import { playfair } from "./styles";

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
            className="flex min-h-[88px] items-center justify-center rounded-sm border border-[#e8e0d4] bg-white px-4 py-4 no-underline transition-colors hover:border-[#171614]"
          >
            <BrandLogo name={name} />
          </Link>
        ))}
      </div>
    </section>
  );
}
