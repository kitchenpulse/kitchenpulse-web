import Link from "next/link";
import { CITIES } from "@/lib/locations";
import { SERVICE_LABELS, cityPath, cityServicePath } from "@/lib/locations/constants";
import type { ServiceSlug } from "@/lib/locations/types";

const playfair = { fontFamily: "var(--font-playfair), 'Playfair Display', Georgia, serif" } as const;

type Props = {
  /** When set, chips link to the service×city page; otherwise to the city hub. */
  service?: ServiceSlug;
  heading?: string;
  body?: string;
  /** Show all 22 cities (default) or only the first N. */
  limit?: number;
  tinted?: boolean;
};

/**
 * Crawlable block of links to the city landing pages. Gives the /locations
 * pages internal links from the homepage, services and equipment guides.
 */
export default function PopularCities({
  service,
  heading,
  body,
  limit,
  tinted = false,
}: Props) {
  const cities = limit ? CITIES.slice(0, limit) : CITIES;
  const label = service ? SERVICE_LABELS[service].label.toLowerCase() : null;
  const title =
    heading ??
    (label ? `${SERVICE_LABELS[service!].label} in your city` : "Cities we work in");

  return (
    <section className={tinted ? "border-t border-white/[0.10] bg-[#171614]" : "border-t border-white/[0.10]"}>
      <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
        <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
          {title}
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">
          {body ??
            (label
              ? `Our own team is on site for ${label} in these cities — pick yours for local detail, or see all city pages.`
              : "Our own team is on site in each of these cities — pick yours for local detail.")}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {cities.map((city) => (
            <Link
              key={city.slug}
              href={service ? cityServicePath(city.slug, service) : cityPath(city.slug)}
              className="rounded-sm border border-white/20 px-4 py-2 text-sm text-[#f2efe9] no-underline hover:border-orange-500/50 hover:text-orange-500"
            >
              {city.name}
            </Link>
          ))}
          <Link
            href="/locations"
            className="rounded-sm border border-transparent px-4 py-2 text-sm text-[#a8a29a] no-underline hover:text-orange-500"
          >
            All city pages
          </Link>
        </div>
      </div>
    </section>
  );
}
