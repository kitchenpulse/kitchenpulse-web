/** Shared JSON-LD helpers for AI discovery / structured data. */
export const SITE_URL = "https://kitchenpulse.in";
export const ORG_ID = `${SITE_URL}/#organization`;

export type Crumb = { name: string; path: string };
export type Faq = { q: string; a: string };

const abs = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path === "/" ? "/" : path}`;

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export function faqPageJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export const FOUNDERS = [
  {
    "@type": "Person",
    "@id": `${SITE_URL}/about#shubham-gupta`,
    name: "Shubham Gupta",
    jobTitle: "Director",
    url: `${SITE_URL}/about`,
    sameAs: ["https://www.linkedin.com/in/shubhamgupta12/"],
    worksFor: { "@id": ORG_ID },
  },
  {
    "@type": "Person",
    "@id": `${SITE_URL}/about#sushant-oundhakar`,
    name: "Sushant Oundhakar",
    jobTitle: "Co-founder & COO",
    url: `${SITE_URL}/about`,
    sameAs: ["https://www.linkedin.com/in/sushant-oundhakar/"],
    worksFor: { "@id": ORG_ID },
  },
];
