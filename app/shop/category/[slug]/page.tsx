import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShopListing from "@/components/shop/ShopListing";
import { categoryTrail, childCategories, getCategory } from "@/lib/shop/data";
import type { ShopQuery } from "@/lib/shop/data";
import { playfair } from "@/components/shop/styles";
import CartLink from "@/components/shop/CartLink";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ShopQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCategory(slug);
  if (!c) return {};
  return {
    title: `${c.name} — The Pulse Pantry`,
    description: `Shop ${c.count} ${c.name.toLowerCase()} products online from The Pulse Pantry by Kitchen Pulse. GST invoice, pan-India delivery, team support for HoReCa and cloud kitchens.`,
    alternates: { canonical: `/shop/category/${c.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const c = getCategory(slug);
  if (!c || c.count === 0) notFound();
  const query = { ...(await searchParams), category: slug };
  const trail = categoryTrail(slug);
  const subs = childCategories(slug);
  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-28 md:pt-32">
        <nav className="mb-4 text-xs text-[#8c8680]" aria-label="Breadcrumb">
          <Link href="/shop" className="no-underline hover:text-orange-500">The Pulse Pantry</Link>
          {trail.map((t) => (
            <span key={t.slug}>
              {" / "}
              <Link href={`/shop/category/${t.slug}`} className="no-underline hover:text-orange-500">{t.name}</Link>
            </span>
          ))}
        </nav>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-3xl font-black tracking-tight md:text-4xl" style={playfair}>{c.name}</h1>
          <CartLink />
        </div>
        <ShopListing basePath={`/shop/category/${slug}`} query={query} subcategories={subs} />
      </section>
    </main>
  );
}
