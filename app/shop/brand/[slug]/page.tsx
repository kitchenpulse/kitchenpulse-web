import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ShopListing from "@/components/shop/ShopListing";
import ShopShell from "@/components/shop/ShopShell";
import { BrandLogo } from "@/components/shop/BrandLogo";
import type { ShopQuery } from "@/lib/shop/data";
import { brandLogoSrc, getBrandBySlug } from "@/lib/shop/storefront";
import { isRetiredBrand } from "@/lib/shop/retired-redirects";
import { playfair } from "@/components/shop/styles";
import { listingQuoteMessage } from "@/lib/shop/config";
import BulkDiscountCallout from "@/components/shop/BulkDiscountCallout";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ShopQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = getBrandBySlug(slug);
  if (!b) return {};
  return {
    title: `${b.name} commercial kitchen equipment`,
    description: `Shop ${b.count} ${b.name} products from Kitchen Pulse for restaurants, cloud kitchens, QSRs and cafés. GST invoice and pan-India delivery.`,
    alternates: { canonical: `/shop/brand/${b.slug}` },
  };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  // Brands that no longer have any products in the store.
  if (isRetiredBrand(slug)) permanentRedirect("/shop");
  const b = getBrandBySlug(slug);
  if (!b || b.count === 0) notFound();
  const query = { ...(await searchParams), brand: b.name };
  const logo = brandLogoSrc(b.name);
  return (
    <ShopShell>
      <nav className="mb-4 text-xs text-[#6e6860]" aria-label="Breadcrumb">
        <Link href="/shop" className="no-underline hover:text-orange-600">The Pulse Pantry</Link>
        {" / "}
        <span>{b.name}</span>
      </nav>
      {logo ? (
        <div className="mb-2">
          {/* Logo is the visible heading; alt is empty so the sr-only H1 is announced once. */}
          <BrandLogo
            name={b.name}
            alt=""
            className="h-12 w-auto max-w-[14rem] object-contain object-left md:h-14"
          />
          <h1 className="sr-only">{b.name}</h1>
        </div>
      ) : (
        <h1 className="mb-2 text-3xl font-black tracking-tight md:text-4xl" style={playfair}>
          {b.name}
        </h1>
      )}
      {b.slug === "western" ? (
        <p className="mb-3 max-w-3xl text-sm leading-relaxed text-[#4a453f]">
          Find Western Refrigeration chest freezers, scooping parlour and eutectic freezers, combi coolers and visi coolers at Kitchen Pulse. Open any product to check its listed capacity and dimensions, and our team can include it in a kitchen fit-out if you are planning one.
        </p>
      ) : (
          <p className="mb-3 max-w-3xl text-sm leading-relaxed text-[#4a453f]">
            {b.name} equipment and supplies from Kitchen Pulse for restaurants, cloud kitchens, QSRs, cafés and hotel kitchens.
            Prices exclude GST. We can include these products in a pan-India fit-out, with HVAC and stainless fabrication planned on the same job.
          </p>
      )}
      <p className="mb-4 text-sm text-[#6e6860]">{b.count.toLocaleString("en-IN")} products · Prices exclude GST</p>
      <BulkDiscountCallout
        message={listingQuoteMessage(b.name)}
        tone="light"
        className="mb-8"
      />
      <ShopListing basePath={`/shop/brand/${b.slug}`} query={query} subcategories={[]} />
    </ShopShell>
  );
}
