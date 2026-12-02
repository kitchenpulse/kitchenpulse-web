import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryTrail, getProduct } from "@/lib/shop/data";
import Gallery from "@/components/shop/Gallery";
import AddToCart from "@/components/shop/AddToCart";
import CartLink from "@/components/shop/CartLink";
import { playfair } from "@/components/shop/styles";
import { whatsappUrl } from "@/components/ui/CtaButtons";

export const revalidate = 86400;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };
const SITE = "https://kitchenpulse.in";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const desc = (p.short || p.name).slice(0, 155);
  return {
    title: p.name.length > 60 ? p.name.slice(0, 57) + "…" : p.name,
    description: desc,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.name, description: desc, url: `${SITE}/shop/${p.slug}`, images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const trail = categoryTrail(p.category);
  const offers =
    p.variants.length > 1
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: Math.min(...p.variants.map((v) => v.price)),
          highPrice: Math.max(...p.variants.map((v) => v.price)),
          offerCount: p.variants.length,
          availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/BackOrder",
        }
      : {
          "@type": "Offer",
          url: `${SITE}/shop/${p.slug}`,
          priceCurrency: "INR",
          price: p.price,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: p.price,
            priceCurrency: "INR",
            valueAddedTaxIncluded: false,
          },
          availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/BackOrder",
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@type": "Organization", name: "Kitchen Pulse" },
        };
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku ?? undefined,
    mpn: p.model ?? undefined,
    brand: { "@type": "Brand", name: p.brand },
    image: p.images,
    description: p.short || p.name,
    category: trail.map((t) => t.name).join(" > "),
    offers,
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "The Pulse Pantry", item: `${SITE}/shop` },
      ...trail.map((t, i) => ({ "@type": "ListItem", position: i + 2, name: t.name, item: `${SITE}/shop/category/${t.slug}` })),
      { "@type": "ListItem", position: trail.length + 2, name: p.name, item: `${SITE}/shop/${p.slug}` },
    ],
  };
  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-28 md:pt-32">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav className="text-xs text-[#8c8680]" aria-label="Breadcrumb">
            <Link href="/shop" className="no-underline hover:text-orange-500">The Pulse Pantry</Link>
            {trail.map((t) => (
              <span key={t.slug}>
                {" / "}
                <Link href={`/shop/category/${t.slug}`} className="no-underline hover:text-orange-500">{t.name}</Link>
              </span>
            ))}
          </nav>
          <CartLink />
        </div>
        <div className="grid gap-10 lg:grid-cols-2">
          <Gallery images={p.images} alt={p.name} />
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-orange-500">{p.brand}</p>
            <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight md:text-4xl" style={playfair}>
              {p.name}
            </h1>
            <p className="mt-2 text-xs text-[#8c8680]">
              {p.sku ? `SKU: ${p.sku}` : ""}
              {p.model ? ` · Model: ${p.model}` : ""}
            </p>
            {p.short && <p className="mt-4 text-[#b0aaa2]">{p.short}</p>}
            <div className="mt-6">
              <AddToCart
                slug={p.slug}
                name={p.name}
                image={p.images[0] ?? null}
                price={p.price}
                mrp={p.mrp}
                gstRate={p.gstRate}
                inStock={p.inStock}
                variants={p.variants}
              />
            </div>
            <a
              href={whatsappUrl(`Hi Kitchen Pulse, I'd like a bulk quote for: ${p.name} (${SITE}/shop/${p.slug})`)}
              className="mt-4 inline-block text-sm text-[#b0aaa2] underline hover:text-orange-500"
            >
              Need bulk pricing? Ask on WhatsApp
            </a>
            {p.specs.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-xl font-bold" style={playfair}>Specifications</h2>
                <table className="w-full text-sm">
                  <tbody>
                    {p.specs.map((s) => (
                      <tr key={s.name} className="border-b border-white/10">
                        <th className="w-2/5 py-2 pr-4 text-left font-medium text-[#8c8680]">{s.name}</th>
                        <td className="py-2 text-[#f2efe9]">{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        {p.descriptionHtml && (
          <div className="mt-12 max-w-4xl">
            <h2 className="mb-4 text-2xl font-bold" style={playfair}>Description</h2>
            <div
              className="kp-prose space-y-3 text-[#b0aaa2] [&_h2]:text-[#f2efe9] [&_h3]:text-[#f2efe9] [&_h4]:text-[#f2efe9] [&_h5]:text-[#f2efe9] [&_li]:ml-5 [&_ul]:list-disc [&_ol]:list-decimal [&_strong]:text-[#f2efe9] [&_table]:w-full [&_td]:border [&_td]:border-white/10 [&_td]:p-2 [&_th]:border [&_th]:border-white/10 [&_th]:p-2"
              dangerouslySetInnerHTML={{ __html: p.descriptionHtml }}
            />
          </div>
        )}
      </section>
    </main>
  );
}
