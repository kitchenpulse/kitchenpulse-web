import type { Metadata } from "next";
import Link from "next/link";
import ShopListing from "@/components/shop/ShopListing";
import { topCategories } from "@/lib/shop/data";
import type { ShopQuery } from "@/lib/shop/data";
import CartLink from "@/components/shop/CartLink";
import { PulsePantryMark, PulsePantrySubline } from "@/components/shop/PulsePantryMark";
import { STORE_META_DESCRIPTION, STORE_META_TITLE } from "@/lib/shop/config";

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
  const tops = topCategories();
  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-28 md:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <PulsePantryMark
              as="h1"
              className="text-[clamp(40px,6vw,68px)] font-black leading-[1.05] tracking-tight text-[#f2efe9]"
            />
            <PulsePantrySubline className="mt-3 text-[15px] font-medium tracking-wide text-[#d7d0c7]" />
            <p className="mt-4 max-w-2xl text-[#b0aaa2]">
              Order online with a GST invoice. Pay by bank transfer after checkout. Our team will call you to
              confirm the order and logistics cost.
            </p>
          </div>
          <CartLink />
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {tops.map((c) => (
            <Link
              key={c.slug}
              href={`/shop/category/${c.slug}`}
              className="rounded-sm border border-white/10 bg-[#171614] p-4 no-underline transition-colors hover:border-orange-500/50"
            >
              <p className="font-medium text-[#f2efe9]">{c.name}</p>
              <p className="text-xs text-[#8c8680]">{c.count} products</p>
            </Link>
          ))}
        </div>
        <div className="mt-12">
          <ShopListing basePath="/shop" query={query} subcategories={[]} />
        </div>
      </section>
    </main>
  );
}
