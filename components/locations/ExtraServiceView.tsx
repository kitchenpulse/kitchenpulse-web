import Link from "next/link";
import { CtaGroup, ServiceCtaBand } from "@/components/ui/CtaButtons";
import {
  EXTRA_SERVICES,
  EXTRA_SERVICE_SLUGS,
  extraServicePath,
  hasExtraPages,
  type ExtraPage,
} from "@/lib/locations/extra";
import { extraServiceJsonLd } from "@/lib/locations/extra/schema";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  SERVICE_LABELS,
  cityPath,
  cityServicePath,
  whatsappForCity,
} from "@/lib/locations/constants";
import { getCity } from "@/lib/locations";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/locations/schema";
import { SERVICE_SLUGS } from "@/lib/locations/types";
import FaqSection from "./FaqSection";
import JsonLdScript from "./JsonLdScript";
import { linkClass, playfair } from "./LocationStyles";

export default function ExtraServiceView({ page }: { page: ExtraPage }) {
  const { city, facts, service } = page;
  const def = EXTRA_SERVICES[service];
  const display = facts.display;
  const others = EXTRA_SERVICE_SLUGS.filter((s) => s !== service);
  const nearby = city.nearby
    .map((slug) => getCity(slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));
  const path = extraServicePath(city.slug, service);

  return (
    <main className="w-full bg-[#0f0e0d] text-[#f2efe9]">
      <JsonLdScript data={faqJsonLd(page.faqs)} />
      <JsonLdScript data={extraServiceJsonLd(page)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Locations", path: "/locations" },
          { name: city.name, path: cityPath(city.slug) },
          { name: def.shortLabel, path },
        ])}
      />

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-28 md:pt-32 md:pb-20">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-orange-500">
          <Link href="/locations" className="text-orange-500 no-underline hover:underline">
            Locations
          </Link>
          {" / "}
          <Link href={cityPath(city.slug)} className="text-orange-500 no-underline hover:underline">
            {city.name}
          </Link>
          {" / "}
          {def.shortLabel}
        </p>
        <h1
          className="max-w-3xl text-4xl font-black leading-tight tracking-tight md:text-5xl"
          style={playfair}
        >
          {page.h1}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#b0aaa2]">{page.intro}</p>
        <CtaGroup
          className="mt-8"
          whatsappMessage={whatsappForCity(display, def.whatsappTopic)}
          primaryLabel="Get a quote"
          showServices
        />
      </section>

      <section className="border-y border-white/[0.10] bg-[#171614]">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 py-14 md:grid-cols-3 md:py-16">
          {page.snapshots.map((item) => (
            <div key={item.title}>
              <p className="text-2xl font-bold text-orange-500">{item.title}</p>
              <p className="mt-2 text-sm text-[#b0aaa2]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
          {page.localHeading}
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">{page.localBody}</p>
        <h3 className="mt-8 text-lg font-semibold">What we check on a {display} site</h3>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 leading-relaxed text-[#b0aaa2]">
          {page.checks.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl leading-relaxed text-[#b0aaa2]">
          {page.areasLine} For the national offer, see{" "}
          <Link href={def.nationalPath} className={linkClass}>
            {def.nationalLabel}
          </Link>
          .
        </p>
      </section>

      <section className="bg-[#171614]">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
            {page.scopeHeading}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {page.scope.map((item) => (
              <div key={item.title} className="rounded-md border border-white/[0.12] bg-[#0f0e0d] p-5">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#b0aaa2]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
          {page.processHeading}
        </h2>
        <ol className="mt-10 space-y-8">
          {page.process.map((step, i) => (
            <li key={step.title} className="flex gap-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-semibold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-[#b0aaa2]">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-[#171614]">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
            Related services in {display}
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">
            {display} overview:{" "}
            <Link href={cityPath(city.slug)} className={linkClass}>
              Kitchen Pulse in {city.name}
            </Link>
            . Core services:{" "}
            {SERVICE_SLUGS.map((slug, i) => (
              <span key={slug}>
                {i ? ", " : ""}
                <Link href={cityServicePath(city.slug, slug)} className={linkClass}>
                  {SERVICE_LABELS[slug].label.toLowerCase()}
                </Link>
              </span>
            ))}
            . Specialist services:{" "}
            {others.map((slug, i) => (
              <span key={slug}>
                {i ? ", " : ""}
                <Link href={extraServicePath(city.slug, slug)} className={linkClass}>
                  {EXTRA_SERVICES[slug].label.toLowerCase()}
                </Link>
              </span>
            ))}
            .
          </p>
          <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">
            Planning the equipment? See the{" "}
            <Link href="/equipment" className={linkClass}>
              equipment guides
            </Link>{" "}
            and the{" "}
            <Link href="/guides" className={linkClass}>
              buyer guides
            </Link>
            , or browse kitchen equipment and tableware in{" "}
            <Link href="/shop" className={linkClass}>
              The Pulse Pantry
            </Link>
            .
          </p>
          <p className="mt-6 text-sm text-[#a8a29a]">
            Contact:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
              {CONTACT_EMAIL}
            </a>
            {" · "}
            <a href="tel:+919082736776" className={linkClass}>
              {CONTACT_PHONE_DISPLAY}
            </a>
          </p>
        </div>
      </section>

      <FaqSection heading={`Questions about ${def.label.toLowerCase()} in ${display}`} faqs={page.faqs} />

      {nearby.length ? (
        <section className="border-t border-white/[0.10]">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
            <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
              {def.shortLabel} in nearby cities
            </h2>
            <div className="mt-8 flex flex-wrap gap-3">
              {nearby.map((item) => (
                <Link
                  key={item.slug}
                  href={hasExtraPages(item.slug) ? extraServicePath(item.slug, service) : cityPath(item.slug)}
                  className="rounded-sm border border-white/20 px-4 py-2 text-sm text-[#f2efe9] no-underline hover:border-orange-500/50 hover:text-orange-500"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <ServiceCtaBand
        heading={page.ctaHeading}
        body={page.ctaBody}
        whatsappMessage={whatsappForCity(display, def.whatsappTopic)}
      />
    </main>
  );
}
