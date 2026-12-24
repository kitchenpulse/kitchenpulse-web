import Link from "next/link";
import { CtaGroup, ServiceCtaBand } from "@/components/ui/CtaButtons";
import JsonLdScript from "@/components/locations/JsonLdScript";
import { playfair } from "@/components/locations/LocationStyles";
import {
  SITE_URL,
  guidePath,
  sectionId,
  stripLinks,
  type Guide,
} from "@/lib/guides";
import RichText from "./RichText";

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function buildGuideJsonLd(guide: Guide) {
  const url = `${SITE_URL}${guidePath(guide.slug)}`;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.h1,
    description: guide.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    image: `${SITE_URL}/og-image.jpg`,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    inLanguage: "en-IN",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: stripLinks(item.a) },
    })),
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
      { "@type": "ListItem", position: 3, name: guide.title, item: url },
    ],
  };
  return { article, faq, breadcrumbs };
}

export default function GuideView({ guide }: { guide: Guide }) {
  const { article, faq, breadcrumbs } = buildGuideJsonLd(guide);

  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]">
      <JsonLdScript data={article} />
      <JsonLdScript data={faq} />
      <JsonLdScript data={breadcrumbs} />

      <section className="mx-auto max-w-3xl px-6 pb-12 pt-28 md:pt-32 md:pb-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#8c8680]">
          <Link href="/" className="no-underline hover:text-orange-500">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/guides" className="no-underline hover:text-orange-500">
            Guides
          </Link>
        </nav>
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
          {guide.category}
        </p>
        <h1
          className="text-3xl font-black leading-tight tracking-tight md:text-5xl"
          style={playfair}
        >
          {guide.h1}
        </h1>
        <p className="mt-5 text-sm text-[#8c8680]">
          By Kitchen Pulse · Updated{" "}
          <time dateTime={guide.dateModified}>
            {formatDate(guide.dateModified)}
          </time>{" "}
          · {guide.readMinutes} min read
        </p>
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-[#b0aaa2]">
          {guide.intro.map((para) => (
            <p key={para.slice(0, 40)}>
              <RichText text={para} />
            </p>
          ))}
        </div>
        <CtaGroup
          className="mt-8"
          whatsappMessage={guide.whatsappMessage}
          primaryLabel="Book a consultation"
          showServices
        />
      </section>

      <section className="border-y border-white/[0.10] bg-[#171614]">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
            In this guide
          </p>
          <ol className="mt-4 grid gap-x-8 gap-y-2 text-[15px] text-[#b0aaa2] md:grid-cols-2">
            {guide.sections.map((section) => (
              <li key={section.heading}>
                <a
                  href={`#${sectionId(section.heading)}`}
                  className="no-underline hover:text-orange-500"
                >
                  {section.heading}
                </a>
              </li>
            ))}
            {guide.faqSchemaOnly ? null : (
              <li>
                <a href="#faq" className="no-underline hover:text-orange-500">
                  Frequently asked questions
                </a>
              </li>
            )}
          </ol>
        </div>
      </section>

      <article className="mx-auto max-w-3xl px-6 py-14 md:py-16">
        {guide.sections.map((section) => (
          <section
            key={section.heading}
            id={sectionId(section.heading)}
            className="scroll-mt-28 pb-12 last:pb-0"
          >
            <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
              {section.heading}
            </h2>
            <div className="mt-5 space-y-5">
              {section.blocks.map((block, i) => {
                switch (block.type) {
                  case "p":
                    return (
                      <p key={i} className="leading-relaxed text-[#b0aaa2]">
                        <RichText text={block.text} />
                      </p>
                    );
                  case "h3":
                    return (
                      <h3 key={i} className="pt-2 text-lg font-semibold text-[#f2efe9]">
                        {block.text}
                      </h3>
                    );
                  case "ul":
                    return (
                      <ul
                        key={i}
                        className="list-disc space-y-2 pl-5 leading-relaxed text-[#b0aaa2] marker:text-orange-500"
                      >
                        {block.items.map((item) => (
                          <li key={item.slice(0, 50)}>
                            <RichText text={item} />
                          </li>
                        ))}
                      </ul>
                    );
                  case "ol":
                    return (
                      <ol
                        key={i}
                        className="list-decimal space-y-2 pl-5 leading-relaxed text-[#b0aaa2] marker:font-semibold marker:text-orange-500"
                      >
                        {block.items.map((item) => (
                          <li key={item.slice(0, 50)}>
                            <RichText text={item} />
                          </li>
                        ))}
                      </ol>
                    );
                  case "note":
                    return (
                      <p
                        key={i}
                        className="rounded-md border border-orange-500/30 bg-[#171614] p-4 text-[15px] leading-relaxed text-[#d6d0c7]"
                      >
                        <RichText text={block.text} />
                      </p>
                    );
                }
              })}
            </div>
          </section>
        ))}
      </article>

      {guide.faqSchemaOnly ? null : (
      <section id="faq" className="scroll-mt-28 border-t border-white/[0.10] bg-[#171614]">
        <div className="mx-auto max-w-3xl px-6 py-14 md:py-16">
          <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
            Frequently asked questions
          </h2>
          <dl className="mt-8 space-y-6">
            {guide.faqs.map((item) => (
              <div key={item.q}>
                <dt className="text-lg font-semibold">{item.q}</dt>
                <dd className="mt-2 leading-relaxed text-[#b0aaa2]">
                  <RichText text={item.a} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      )}

      <section className="border-t border-white/[0.10]">
        <div className="mx-auto max-w-3xl px-6 py-12">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
            Keep reading
          </p>
          <ul className="mt-4 space-y-2">
            {guide.related.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[#f2efe9] underline-offset-2 hover:text-orange-500 hover:underline"
                >
                  {link.label} →
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/guides"
                className="text-[#8c8680] underline-offset-2 hover:text-orange-500 hover:underline"
              >
                All guides →
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <ServiceCtaBand
        heading={guide.ctaHeading}
        body={guide.ctaBody}
        whatsappMessage={guide.whatsappMessage}
      />
    </main>
  );
}
