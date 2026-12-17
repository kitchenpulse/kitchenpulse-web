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
          "End-to-end F&B and D2C growth partner: restaurant real estate, civil and HVAC, commercial kitchen equipment, staffing, culinary innovation, and aggregator digital marketing across India.",
        sameAs: [
          "https://www.linkedin.com/company/kitchen-pulse",
          "https://www.instagram.com/kitchenpulse_official/",
        ],
        founder: [
          { "@type": "Person", name: "Shubham Gupta", jobTitle: "Director" },
          { "@type": "Person", name: "Sushant Oundhakar", jobTitle: "Director" },
        ],
      },
      {
        "@type": "LocalBusiness",
        "@id": "https://kitchenpulse.in/#localbusiness",
        name: "Kitchen Pulse",
        url: "https://kitchenpulse.in",
        image: "https://kitchenpulse.in/apple-touch-icon.png",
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
        publisher: { "@id": "https://kitchenpulse.in/#organization" },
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
