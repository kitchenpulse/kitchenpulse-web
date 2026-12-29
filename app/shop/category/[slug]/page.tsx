import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ShopListing from "@/components/shop/ShopListing";
import ShopShell from "@/components/shop/ShopShell";
import { categoryTrail, childCategories, getCategory, getCategoryCopy } from "@/lib/shop/data";
import { retiredCategoryDestination } from "@/lib/shop/retired-redirects";
import type { ShopQuery } from "@/lib/shop/data";
import { playfair } from "@/components/shop/styles";
import { FABRICATED_COPY, FABRICATED_SIZE_NOTE, listingQuoteMessage } from "@/lib/shop/config";
import BulkDiscountCallout from "@/components/shop/BulkDiscountCallout";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ShopQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCategory(slug);
  if (!c) return {};
  const copy = getCategoryCopy(slug);
  const trail = categoryTrail(slug);
  const fabricated = trail.some((t) => t.slug === "fabricated-products");
  return {
    title: copy?.title ?? `${c.name} for Commercial Kitchens`,
    description:
      copy?.description ??
      (fabricated
        ? `${c.count} ${c.name} from Kitchen Pulse. ${FABRICATED_COPY} ${FABRICATED_SIZE_NOTE} Get a quote for stainless steel fabrication.`
        : `Shop ${c.count} ${c.name.toLowerCase()} products from Kitchen Pulse. GST invoice, pan-India delivery, team support for HoReCa and cloud kitchens.`),
    alternates: { canonical: `/shop/category/${c.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const retiredTo = retiredCategoryDestination(slug);
  if (retiredTo) permanentRedirect(retiredTo);
  const c = getCategory(slug);
  if (c && c.count === 0) {
    let parent = c.parent ? getCategory(c.parent) : undefined;
    while (parent && parent.count === 0) {
      parent = parent.parent ? getCategory(parent.parent) : undefined;
    }
    permanentRedirect(parent ? `/shop/category/${parent.slug}` : "/shop");
  }
  if (!c) notFound();
  const copy = getCategoryCopy(slug);
  const query = { ...(await searchParams), category: slug };
  const trail = categoryTrail(slug);
  const subs = childCategories(slug);
  const SITE = "https://kitchenpulse.in";
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "The Pulse Pantry", item: `${SITE}/shop` },
      ...trail.map((t, i) => ({ "@type": "ListItem", position: i + 2, name: t.name, item: `${SITE}/shop/category/${t.slug}` })),
    ],
  };
  const collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: copy?.h1 ?? c.name,
    url: `${SITE}/shop/category/${c.slug}`,
    description: copy?.intro,
    isPartOf: { "@type": "WebSite", name: "The Pulse Pantry by Kitchen Pulse", url: `${SITE}/shop` },
    mainEntity: { "@type": "ItemList", numberOfItems: c.count },
  };
  const faqLd =
    copy?.faqs?.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: copy.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;
  return (
    <ShopShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collection) }} />
      {faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /> : null}
      <nav className="mb-4 text-xs text-[#6e6860]" aria-label="Breadcrumb">
        <Link href="/shop" className="no-underline hover:text-orange-600">The Pulse Pantry</Link>
        {trail.map((t) => (
          <span key={t.slug}>
            {" / "}
            <Link href={`/shop/category/${t.slug}`} className="no-underline hover:text-orange-600">{t.name}</Link>
          </span>
        ))}
      </nav>
      <h1 className="mb-3 text-3xl font-black tracking-tight md:text-4xl" style={playfair}>{copy?.h1 ?? c.name}</h1>
      {copy?.intro ? (
        <p className="mb-4 max-w-3xl text-sm leading-relaxed text-[#4a453f]">{copy.intro}</p>
      ) : null}
      {trail.some((t) => t.slug === "fabricated-products") && (
        <p className="mb-4 max-w-2xl text-sm leading-relaxed text-[#4a453f]">
          {FABRICATED_COPY} {FABRICATED_SIZE_NOTE} Share your drawing or layout and we will quote the unit.
        </p>
      )}
      <p className="mb-6 text-sm text-[#4a453f]">
        <Link href="/services/commercial-kitchen-equipment" className="text-[#0f766e] no-underline hover:text-orange-600">
          Equipment supply
        </Link>
        {" · "}
        <Link href="/services/commercial-kitchen-fit-out" className="text-[#0f766e] no-underline hover:text-orange-600">
          Kitchen fit-outs
        </Link>
        {" · "}
        <Link href="/services/kitchen-hvac" className="text-[#0f766e] no-underline hover:text-orange-600">
          Kitchen HVAC
        </Link>
      </p>
      <BulkDiscountCallout
        message={listingQuoteMessage(c.name)}
        tone="light"
        className="mb-8"
      />
      <ShopListing basePath={`/shop/category/${slug}`} query={query} subcategories={subs} />
      {copy?.faqs?.length ? (
        <section className="mt-12 max-w-3xl">
          <h2 className="mb-4 text-2xl font-bold" style={playfair}>Frequently asked questions</h2>
          <dl className="space-y-5">
            {copy.faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold text-[#171614]">{f.q}</dt>
                <dd className="mt-1 text-sm text-[#4a453f]">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </ShopShell>
  );
}
