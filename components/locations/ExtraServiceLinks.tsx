import Link from "next/link";
import {
  EXTRA_CITY_SLUGS,
  EXTRA_SERVICES,
  EXTRA_SERVICE_SLUGS,
  extraServicePath,
} from "@/lib/locations/extra";
import { EXTRA_CITY_FACTS } from "@/lib/locations/extra/cities";
import { playfair } from "./LocationStyles";

/** Crawlable grid of the specialist service × city pages. */
export default function ExtraServiceLinks({
  heading = "Specialist services in our key cities",
  tinted = false,
}: {
  heading?: string;
  tinted?: boolean;
}) {
  return (
    <section className={tinted ? "border-t border-white/[0.10] bg-[#171614]" : "border-t border-white/[0.10]"}>
      <div className="mx-auto max-w-5xl px-6 py-14 md:py-16">
        <h2 className="text-2xl font-bold md:text-3xl" style={playfair}>
          {heading}
        </h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-[#b0aaa2]">
          Restaurant construction, turnkey contracting, outlet fit-out and LPG gas systems,
          with our own team on site in {EXTRA_CITY_SLUGS.length} major cities and across India.
        </p>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {EXTRA_SERVICE_SLUGS.map((service) => (
            <div key={service}>
              <h3 className="text-lg font-semibold">{EXTRA_SERVICES[service].label}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {EXTRA_CITY_FACTS.map((c) => (
                  <Link
                    key={c.slug}
                    href={extraServicePath(c.slug, service)}
                    className="rounded-sm border border-white/20 px-3 py-1.5 text-sm text-[#f2efe9] no-underline hover:border-orange-500/50 hover:text-orange-500"
                  >
                    {c.display}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
