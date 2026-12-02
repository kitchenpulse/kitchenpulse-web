import type { CityPage, FaqItem, NamedNote } from "../types";
import { getCity } from "../index";
import { EXTRA_CITY_FACTS, EXTRA_CITY_SLUGS, type ExtraCityFacts } from "./cities";
import { CHECKS } from "./checks";
import { LOCAL } from "./local";
import {
  EXTRA_SERVICES,
  EXTRA_SERVICE_SLUGS,
  type ExtraServiceSlug,
} from "./services";

export { EXTRA_CITY_SLUGS, EXTRA_SERVICES, EXTRA_SERVICE_SLUGS };
export type { ExtraServiceSlug };

export type ExtraPage = {
  city: CityPage;
  facts: ExtraCityFacts;
  service: ExtraServiceSlug;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  snapshots: NamedNote[];
  localHeading: string;
  localBody: string;
  checks: string[];
  areasLine: string;
  scopeHeading: string;
  scope: NamedNote[];
  processHeading: string;
  process: NamedNote[];
  faqs: FaqItem[];
  ctaHeading: string;
  ctaBody: string;
};

/** Each city gets its own local FAQ plus two generic ones, rotated so pages differ. */
function pickFaqs(local: FaqItem, pool: FaqItem[], cityIndex: number): FaqItem[] {
  const n = pool.length;
  const a = cityIndex % n;
  const b = (cityIndex + 2) % n;
  return [local, pool[a], pool[b === a ? (b + 1) % n : b]];
}

/** Show four scope cards per page, from a window that moves with the city. */
function pickScope(items: NamedNote[], cityIndex: number): NamedNote[] {
  if (items.length <= 4) return items;
  const start = (cityIndex * 2) % items.length;
  return Array.from({ length: 4 }, (_, i) => items[(start + i) % items.length]);
}

export function isExtraServiceSlug(v: string): v is ExtraServiceSlug {
  return (EXTRA_SERVICE_SLUGS as readonly string[]).includes(v);
}

export function hasExtraPages(citySlug: string): boolean {
  return EXTRA_CITY_SLUGS.includes(citySlug);
}

export function getExtraPage(
  citySlug: string,
  service: ExtraServiceSlug,
): ExtraPage | undefined {
  const city = getCity(citySlug);
  const facts = EXTRA_CITY_FACTS.find((f) => f.slug === citySlug);
  const local = LOCAL[citySlug]?.[service];
  if (!city || !facts || !local) return undefined;
  const def = EXTRA_SERVICES[service];
  const c = facts.display;
  return {
    city,
    facts,
    service,
    title: def.titleFor(c),
    metaDescription: def.metaFor(c, facts.areasShort),
    h1: def.h1For(c),
    intro: local.intro,
    snapshots: def.snapshots(c),
    localHeading: local.heading,
    localBody: local.body,
    checks: CHECKS[citySlug][service],
    areasLine: facts.areasLine,
    scopeHeading: def.scopeHeading(c),
    scope: pickScope(def.scope(c), EXTRA_CITY_SLUGS.indexOf(citySlug)),
    processHeading: def.processHeading(c),
    process: def.process(c),
    faqs: pickFaqs(local.faq, def.faqs(c), EXTRA_CITY_SLUGS.indexOf(citySlug)),
    ctaHeading: def.ctaHeading(c),
    ctaBody: def.ctaBody(c),
  };
}

export function extraServicePath(citySlug: string, service: ExtraServiceSlug) {
  return `/locations/${citySlug}/${service}`;
}

export function listExtraPaths(): string[] {
  return EXTRA_CITY_SLUGS.flatMap((c) =>
    EXTRA_SERVICE_SLUGS.map((s) => extraServicePath(c, s)),
  );
}
