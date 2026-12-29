import type { Metadata } from "next";
import Link from "next/link";
import ShopImage from "@/components/shop/ShopImage";
import ShopListing from "@/components/shop/ShopListing";
import ShopShell from "@/components/shop/ShopShell";
import ShopSearch from "@/components/shop/ShopSearch";
import ProductRow from "@/components/shop/ProductRow";
import BrandMarks from "@/components/shop/BrandMarks";
import TrustBadges from "@/components/shop/TrustBadges";
import BulkDiscountCallout from "@/components/shop/BulkDiscountCallout";
import PriceMatchGuarantee from "@/components/shop/PriceMatchGuarantee";
import { PulsePantryMark, PulsePantrySubline } from "@/components/shop/PulsePantryMark";
import { BULK_COPY, SHOP_PRICE_MATCH_MESSAGE, SHOP_QUOTE_MESSAGE, STORE_META_DESCRIPTION, STORE_META_TITLE, STORE_PRODUCT_COUNT_LABEL } from "@/lib/shop/config";
import type { ShopQuery } from "@/lib/shop/data";
import {
  SHOP_DEPARTMENTS,
  departmentCount,
  isShopListingQuery,
  newArrivalProducts,
  popularProducts,
} from "@/lib/shop/storefront";
import { playfair } from "@/components/shop/styles";

export const metadata: Metadata = {
  title: { absolute: STORE_META_TITLE },
  description: STORE_META_DESCRIPTION,
  alternates: { canonical: "/shop" },
  openGraph: {
    title: STORE_META_TITLE,
    description: STORE_META_DESCRIPTION,
    url: "https://kitchenpulse.in/shop",
  },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<ShopQuery>;
}) {
  const query = await searchParams;
  if (isShopListingQuery(query)) {
    return (
      <ShopShell>
        <p className="mb-2 text-xs uppercase tracking-[0.14em] text-[#6e6860]">The Pulse Pantry</p>
        <h1 className="mb-6 text-3xl font-black tracking-tight md:text-4xl" style={playfair}>
          {query.q ? `Results for “${query.q}”` : "Shop products"}
        </h1>
        <ShopListing basePath="/shop" query={query} subcategories={[]} />
      </ShopShell>
    );
  }

  return (
    <ShopShell>
      <section className="relative overflow-hidden rounded-sm border border-[#e8e0d4] bg-gradient-to-br from-[#fffdf8] via-[#f6f1e8] to-[#efe6d6] px-5 py-10 sm:px-10 sm:py-14">
        <PulsePantryMark
          as="h1"
          className="text-[clamp(36px,6vw,64px)] font-black leading-[1.05] tracking-tight text-[#171614]"
        />
        <PulsePantrySubline className="mt-3 text-[15px] font-medium tracking-wide text-[#3f3a36]" />
        <p className="mt-4 max-w-2xl text-[#4a453f]">
          Shop {STORE_PRODUCT_COUNT_LABEL} commercial kitchen equipment for restaurants, cloud kitchens, QSRs and cafés.
          Prices exclude GST. Pay by bank transfer after checkout — our team will call to confirm the order and logistics.
          Kitchen Pulse also delivers fit-outs and kitchen HVAC across India.
        </p>
        <div className="mt-6">
          <ShopSearch size="hero" />
        </div>
      </section>

      <BulkDiscountCallout message={SHOP_QUOTE_MESSAGE} copy={BULK_COPY} tone="light" className="mt-8" />
      <PriceMatchGuarantee message={SHOP_PRICE_MATCH_MESSAGE} tone="light" className="mt-5" />

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-black tracking-tight text-[#171614] md:text-3xl" style={playfair}>
            Shop by category
          </h2>
          <Link href="/shop?page=1" className="text-sm text-[#0f766e] no-underline hover:text-orange-600">
            View all products →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SHOP_DEPARTMENTS.map((d, index) => (
            <Link
              key={d.slug}
              href={`/shop/category/${d.slug}`}
              className="group overflow-hidden rounded-sm border border-[#e8e0d4] bg-white no-underline transition-colors hover:border-[#171614]"
            >
              <div className="relative aspect-[4/3] bg-[#fbfaf6]">
                <ShopImage
                  src={d.image}
                  alt=""
                  sizes="(max-width: 639px) calc(50vw - 22px), (max-width: 1023px) calc(33vw - 24px), 240px"
                  priority={index < 4}
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="border-t border-[#efe8dc] px-3 py-2.5">
                <p className="font-medium text-[#171614]">{d.label}</p>
                <p className="text-xs text-[#6e6860]">{departmentCount(d.slug).toLocaleString("en-IN")} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <BrandMarks />
      <ProductRow title="Popular" href="/shop?page=1" products={popularProducts(8)} />
      <ProductRow title="New arrivals" href="/shop/brand/mukunda-foods" products={newArrivalProducts(8)} />
      <TrustBadges />
    </ShopShell>
  );
}
