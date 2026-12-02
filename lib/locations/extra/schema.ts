import { SITE } from "../constants";
import type { ExtraPage } from "./index";
import { EXTRA_SERVICES, extraServicePath } from "./index";

function areaServed(page: ExtraPage) {
  const { city, facts } = page;
  const state = {
    "@type": "State",
    name: city.state,
    containedInPlace: { "@type": "Country", name: "India" },
  };
  const cities = [
    { "@type": city.slug === "goa" ? "State" : "City", name: city.name, containedInPlace: state },
  ];
  if (city.slug === "delhi") {
    cities.push(
      { "@type": "City", name: "Gurugram", containedInPlace: { ...state, name: "Haryana" } },
      { "@type": "City", name: "Noida", containedInPlace: { ...state, name: "Uttar Pradesh" } },
    );
  }
  void facts;
  return cities.length === 1 ? cities[0] : cities;
}

export function extraServiceJsonLd(page: ExtraPage) {
  const def = EXTRA_SERVICES[page.service];
  const path = extraServicePath(page.city.slug, page.service);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE}${path}#service`,
    name: `${def.schemaName} in ${page.facts.display}`,
    url: `${SITE}${path}`,
    serviceType: def.serviceType,
    description: page.metaDescription,
    provider: { "@id": `${SITE}/#organization` },
    brand: { "@id": `${SITE}/#organization` },
    areaServed: areaServed(page),
  };
}
