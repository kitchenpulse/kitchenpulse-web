import { FOUNDERS } from "@/lib/schema";
import { REGISTERED_OFFICE_POSTAL_ADDRESS } from "@/lib/locations/constants";
import { CITIES } from "@/lib/locations";

/** India plus every city that has a /locations page. */
const AREA_SERVED = [
  { "@type": "Country", name: "India" },
  ...CITIES.map((city) => ({
    "@type": city.slug === "goa" ? "State" : "City",
    name: city.name,
  })),
];

export default function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://kitchenpulse.in/#organization",
        name: "Kitchen Pulse",
        legalName: "Kitchen Pulse LLP",
        url: "https://kitchenpulse.in",
        logo: {
          "@type": "ImageObject",
          url: "https://kitchenpulse.in/android-chrome-512x512.png",
          width: 512,
          height: 512,
        },
        image: "https://kitchenpulse.in/og-image.jpg",
        areaServed: AREA_SERVED,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "sales",
            telephone: "+91-91676-36653",
            email: "info@kitchenpulse.in",
            areaServed: "IN",
            availableLanguage: ["English", "Hindi"],
          },
        ],
        knowsAbout: [
          "Commercial kitchen fit-out",
          "Restaurant construction",
          "Turnkey cloud kitchen setup",
          "Commercial kitchen equipment",
          "Kitchen HVAC and exhaust",
          "LPG gas bank and gas pipeline installation",
        ],
        email: "info@kitchenpulse.in",
        telephone: "+91-91676-36653",
        address: REGISTERED_OFFICE_POSTAL_ADDRESS,
        description:
          "Kitchen Pulse (Kitchen Pulse LLP) is a consulting and build partner for commercial and cloud kitchens across India: kitchen design and layout, turnkey fit-outs and build-outs, commercial kitchen equipment supply, kitchen HVAC and exhaust, and help for F&B brands to find the ideal spot for their outlet.",
        sameAs: [
          "https://www.linkedin.com/company/kitchen-pulse",
          "https://www.instagram.com/kitchenpulse_official/",
        ],
        founder: FOUNDERS.map(({ "@id": id }) => ({ "@id": id })),
      },
      ...FOUNDERS,
      {
        "@type": ["ProfessionalService", "LocalBusiness"],
        "@id": "https://kitchenpulse.in/#localbusiness",
        name: "Kitchen Pulse",
        url: "https://kitchenpulse.in",
        image: "https://kitchenpulse.in/apple-touch-icon.png",
        logo: "https://kitchenpulse.in/android-chrome-512x512.png",
        telephone: "+91-91676-36653",
        email: "info@kitchenpulse.in",
        address: REGISTERED_OFFICE_POSTAL_ADDRESS,
        areaServed: AREA_SERVED,
        parentOrganization: { "@id": "https://kitchenpulse.in/#organization" },
      },
      {
        "@type": "WebSite",
        "@id": "https://kitchenpulse.in/#website",
        url: "https://kitchenpulse.in",
        name: "Kitchen Pulse",
        inLanguage: "en-IN",
        publisher: { "@id": "https://kitchenpulse.in/#organization" },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: "https://kitchenpulse.in/shop?q={search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
