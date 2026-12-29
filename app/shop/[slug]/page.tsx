import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { categoryTrail, getCategory, getProduct, relatedProducts, secondaryCategories } from "@/lib/shop/data";
import { retiredProductDestination } from "@/lib/shop/retired-redirects";
import { isQuoteOnly } from "@/lib/shop/types";
import { brandToSlug } from "@/lib/shop/storefront";
import Gallery from "@/components/shop/Gallery";
import AddToCart from "@/components/shop/AddToCart";
import FabricatedQuote from "@/components/shop/FabricatedQuote";
import ProductCard from "@/components/shop/ProductCard";
import { playfair } from "@/components/shop/styles";
import BulkDiscountCallout from "@/components/shop/BulkDiscountCallout";
import PriceMatchGuarantee from "@/components/shop/PriceMatchGuarantee";
import ShopShell from "@/components/shop/ShopShell";
import { BULK_COPY, productPriceMatchMessage, productQuoteMessage } from "@/lib/shop/config";

export const revalidate = 86400;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };
const SITE = "https://kitchenpulse.in";

function needsHvacLink(category: string) {
  return /refriger|oven|cook|fryer|griddle|induction|hood|exhaust|hvac|bain|tandoor|salamander|dish|ice|grind/.test(
    category,
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  const title = p.seoTitle || (p.name.length > 60 ? p.name.slice(0, 57) + "…" : p.name);
  const desc = (p.seoDescription || p.short || p.name).slice(0, 158);
  return {
    title,
    description: desc,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: {
      title,
      description: desc,
      url: `${SITE}/shop/${p.slug}`,
      images: p.images.slice(0, 1),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const retiredTo = retiredProductDestination(slug);
  if (retiredTo) permanentRedirect(retiredTo);
  const p = getProduct(slug);
  if (!p) notFound();
  const trail = categoryTrail(p.category);
  const also = secondaryCategories(p);
  const related = relatedProducts(p, 4);
  const category = getCategory(p.category);
  const trailText = (slug: string) => categoryTrail(slug).map((t) => t.name).join(" > ");
  const quoteOnly = isQuoteOnly(p);
  const alt = p.imageAlt || p.name;
  const offers = quoteOnly
    ? undefined
    : p.variants.length > 1
      ? {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: Math.min(...p.variants.map((v) => v.price ?? 0)),
          highPrice: Math.max(...p.variants.map((v) => v.price ?? 0)),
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
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku ?? undefined,
    mpn: p.model ?? undefined,
    brand: { "@type": "Brand", name: p.brand },
    image: p.images,
    description: p.short || p.name,
    category: also.length ? [trailText(p.category), ...also.map((c) => trailText(c.slug))] : trailText(p.category),
  };
  if (offers) ld.offers = offers;
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "The Pulse Pantry", item: `${SITE}/shop` },
      ...trail.map((t, i) => ({ "@type": "ListItem", position: i + 2, name: t.name, item: `${SITE}/shop/category/${t.slug}` })),
      { "@type": "ListItem", position: trail.length + 2, name: p.name, item: `${SITE}/shop/${p.slug}` },
    ],
  };
  const faqLd =
    p.faqs && p.faqs.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: p.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;
  return (
    <ShopShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      {faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /> : null}
        <nav className="mb-6 text-xs text-[#6e6860]" aria-label="Breadcrumb">
            <Link href="/shop" className="no-underline hover:text-orange-600">The Pulse Pantry</Link>
            {trail.map((t) => (
              <span key={t.slug}>
                {" / "}
                <Link href={`/shop/category/${t.slug}`} className="no-underline hover:text-orange-600">{t.name}</Link>
              </span>
            ))}
          </nav>
        <div className="grid gap-10 lg:grid-cols-2">
          <Gallery images={p.images} alt={alt} />
          <div>
            <Link href={`/shop/brand/${brandToSlug(p.brand)}`} className="text-xs uppercase tracking-[0.16em] text-[#0f766e] no-underline hover:text-orange-600">{p.brand}</Link>
            <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight md:text-4xl" style={playfair}>
              {p.name}
            </h1>
            <p className="mt-2 text-xs text-[#8c8680]">
              {p.sku ? `SKU: ${p.sku}` : ""}
              {p.model ? ` · Model: ${p.model}` : ""}
            </p>
            {p.short && <p className="mt-4 text-[#4a453f]">{p.short}</p>}
            {also.length > 0 && (
              <p className="mt-3 text-xs text-[#6e6860]">
                Also listed in:{" "}
                {also.map((c, i) => (
                  <span key={c.slug}>
                    {i > 0 && ", "}
                    <Link href={`/shop/category/${c.slug}`} className="text-[#0f766e] no-underline hover:text-orange-600">
                      {c.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <div className="mt-6">
              {quoteOnly ? (
                <FabricatedQuote message={productQuoteMessage(p.name, `${SITE}/shop/${p.slug}`)} note={p.quoteNote} />
              ) : (
                <AddToCart
                  slug={p.slug}
                  name={p.name}
                  image={p.images[0] ?? null}
                  price={p.price ?? 0}
                  mrp={p.mrp}
                  gstRate={p.gstRate}
                  inStock={p.inStock}
                  variants={p.variants}
                />
              )}
            </div>
            {!quoteOnly && (
              <>
                <PriceMatchGuarantee
                  message={productPriceMatchMessage(p.name, `${SITE}/shop/${p.slug}`)}
                  className="mt-5"
                  tone="light"
                />
                <BulkDiscountCallout
                  message={productQuoteMessage(p.name, `${SITE}/shop/${p.slug}`)}
                  copy={BULK_COPY}
                  className="mt-5"
                  tone="light"
                />
              </>
            )}
            {p.specs.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-xl font-bold" style={playfair}>Specifications</h2>
                <table className="w-full text-sm">
                  <tbody>
                    {p.specs.map((s) => (
                      <tr key={s.name} className="border-b border-[#e8e0d4]">
                        <th className="w-2/5 py-2 pr-4 text-left font-medium text-[#6e6860]">{s.name}</th>
                        <td className="py-2 text-[#171614]">{s.value}</td>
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
              className="kp-prose space-y-3 text-[#4a453f] [&_h2]:text-[#171614] [&_h3]:text-[#171614] [&_h4]:text-[#171614] [&_h5]:text-[#171614] [&_li]:ml-5 [&_ul]:list-disc [&_ol]:list-decimal [&_strong]:text-[#171614] [&_table]:w-full [&_td]:border [&_td]:border-[#e8e0d4] [&_td]:p-2 [&_th]:border [&_th]:border-[#e8e0d4] [&_th]:p-2"
              dangerouslySetInnerHTML={{ __html: p.descriptionHtml }}
            />
          </div>
        )}
        {p.faqs && p.faqs.length > 0 && (
          <section className="mt-12 max-w-4xl">
            <h2 className="mb-4 text-2xl font-bold" style={playfair}>Frequently asked questions</h2>
            <dl className="space-y-5">
              {p.faqs.map((f) => (
                <div key={f.q}>
                  <dt className="font-semibold text-[#171614]">{f.q}</dt>
                  <dd className="mt-1 text-[#4a453f]">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        <section className="mt-12 max-w-4xl rounded-sm border border-[#e8e0d4] bg-[#fbfaf6] p-5">
          <h2 className="text-xl font-bold" style={playfair}>Plan this with the rest of the kitchen</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4a453f]">
            Kitchen Pulse supplies this {category?.name.toLowerCase() ?? "equipment"} with pan-India delivery and can include it in a commercial kitchen fit-out.
            {needsHvacLink(p.category)
              ? " Hot-line and cold-room equipment often needs matching extract, make-up air or refrigeration load, which our HVAC team can size with the layout."
              : ""}
          </p>
          <p className="mt-3 text-sm">
            {category ? (
              <>
                <Link href={`/shop/category/${category.slug}`} className="text-[#0f766e] no-underline hover:text-orange-600">
                  More {category.name.toLowerCase()}
                </Link>
                {" · "}
              </>
            ) : null}
            <Link href="/services/commercial-kitchen-equipment" className="text-[#0f766e] no-underline hover:text-orange-600">
              Equipment supply
            </Link>
            {" · "}
            <Link href="/services/commercial-kitchen-fit-out" className="text-[#0f766e] no-underline hover:text-orange-600">
              Kitchen fit-outs
            </Link>
            {needsHvacLink(p.category) ? (
              <>
                {" · "}
                <Link href="/services/kitchen-hvac" className="text-[#0f766e] no-underline hover:text-orange-600">
                  Kitchen HVAC
                </Link>
              </>
            ) : null}
          </p>
        </section>
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-2xl font-bold" style={playfair}>Related products</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.slug} p={item} />
              ))}
            </div>
          </section>
        )}
    </ShopShell>
  );
}
