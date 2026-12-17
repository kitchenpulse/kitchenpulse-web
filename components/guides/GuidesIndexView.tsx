import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import Link from "next/link";
import { CtaGroup, ServiceCtaBand } from "@/components/ui/CtaButtons";
import JsonLdScript from "@/components/locations/JsonLdScript";
import { playfair } from "@/components/locations/LocationStyles";
import { GUIDES, SITE_URL, guidePath } from "@/lib/guides";

export default function GuidesIndexView() {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Commercial kitchen guides for restaurants and cloud kitchens in India",
    url: `${SITE_URL}/guides`,
    hasPart: GUIDES.map((g) => ({
      "@type": "Article",
      headline: g.h1,
      url: `${SITE_URL}${guidePath(g.slug)}`,
    })),
  };

  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]">
      <BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }]} />
      <JsonLdScript data={itemList} />

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-28 md:pt-32 md:pb-20">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
          Guides
        </p>
        <h1
          className="max-w-3xl text-4xl font-black leading-tight tracking-tight md:text-5xl"
          style={playfair}
        >
          Commercial kitchen guides for restaurants and cloud kitchens
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#b0aaa2]">
          Plain-language buyer guides from the Kitchen Pulse team: how to set up
          a cloud kitchen, plan exhaust and HVAC, choose equipment and run a
          fit-out project in India. Our own team works on site in your city, and
          these guides explain what we check at every step.
        </p>
        <CtaGroup
          className="mt-8"
          whatsappMessage="Hi! I'd like to discuss a commercial kitchen project with Kitchen Pulse."
          primaryLabel="Book a consultation"
          showServices
        />
      </section>

      <section className="border-t border-white/[0.10]">
        <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
          <div className="grid gap-6 md:grid-cols-2">
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={guidePath(guide.slug)}
                className="flex flex-col rounded-md border border-white/[0.12] bg-[#171614] p-6 no-underline transition-colors hover:border-orange-500/40"
              >
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
                  {guide.category}
                </span>
                <h2 className="mt-3 text-xl font-bold text-[#f2efe9]" style={playfair}>
                  {guide.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#b0aaa2]">
                  {guide.excerpt}
                </p>
                <span className="mt-5 text-xs uppercase tracking-[0.14em] text-[#8c8680]">
                  {guide.readMinutes} min read · Read guide →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.10] bg-[#171614]">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
            Related pages
          </h2>
          <ul className="mt-6 grid gap-3 text-[15px] md:grid-cols-2">
            <li>
              <Link href="/services/commercial-kitchen-fit-out" className="text-orange-500 underline-offset-2 hover:underline">
                Commercial kitchen fit-out
              </Link>
            </li>
            <li>
              <Link href="/services/kitchen-hvac" className="text-orange-500 underline-offset-2 hover:underline">
                Kitchen HVAC and exhaust
              </Link>
            </li>
            <li>
              <Link href="/services/commercial-kitchen-equipment" className="text-orange-500 underline-offset-2 hover:underline">
                Commercial kitchen equipment
              </Link>
            </li>
            <li>
              <Link href="/locations" className="text-orange-500 underline-offset-2 hover:underline">
                Cities we work in
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <ServiceCtaBand
        heading="Have a kitchen project in mind?"
        body="Tell us your city, menu and timeline. Our own team will survey the site and outline the design, equipment and HVAC scope."
        whatsappMessage="Hi! I'd like a quote for a commercial kitchen project from Kitchen Pulse."
      />
    </main>
  );
}
