import type { Metadata } from "next";
import Link from "next/link";
import ShopListing from "@/components/shop/ShopListing";
import { topCategories } from "@/lib/shop/data";
import type { ShopQuery } from "@/lib/shop/data";
import { playfair } from "@/components/shop/styles";
import CartLink from "@/components/shop/CartLink";

export const metadata: Metadata = {
  title: "Shop Commercial Kitchen Equipment & Hospitality Supplies Online",
  description:
    "Buy commercial kitchen equipment, refrigeration, smallwares, tableware, packaging and hotel supplies online from Kitchen Pulse. GST invoice, pan-India delivery.",
  alternates: { canonical: "/shop" },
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
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-orange-500">Kitchen Pulse Shop</p>
            <h1 className="text-4xl font-black leading-tight tracking-tight md:text-5xl" style={playfair}>
              Equipment &amp; supplies for commercial kitchens
            </h1>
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
