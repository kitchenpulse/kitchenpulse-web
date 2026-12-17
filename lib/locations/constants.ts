import type { LocationRegion, ServiceSlug } from "./types";

export const SITE = "https://kitchenpulse.in";

export const CONTACT_EMAIL = "info@kitchenpulse.in";
export const CONTACT_PHONE_DISPLAY = "+91 91676 36653";

// Registered office as on the GST certificate (clients do not visit it).
export const NAP_STREET =
  "Flat No. 106, 1st Floor, Sai Kiran, Plot No. 40, Sector 21, Kamothe";
export const NAP_LOCALITY = "Panvel";
export const NAP_DISTRICT = "Raigad";
export const NAP_REGION = "Maharashtra";
export const NAP_COUNTRY = "IN";
export const NAP_POSTAL = "410206";

/** Full registered office address, one line. */
export const REGISTERED_OFFICE_ADDRESS = `${NAP_STREET}, ${NAP_LOCALITY}, ${NAP_DISTRICT}, ${NAP_REGION} ${NAP_POSTAL}`;

/** schema.org PostalAddress for the registered office. */
export const REGISTERED_OFFICE_POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: NAP_STREET,
  addressLocality: NAP_LOCALITY,
  addressRegion: NAP_REGION,
  postalCode: NAP_POSTAL,
  addressCountry: NAP_COUNTRY,
} as const;

export const SERVICE_LABELS: Record<
  ServiceSlug,
  { label: string; shortLabel: string; nationalPath: string; schemaName: string }
> = {
  "kitchen-hvac": {
    label: "Kitchen HVAC & exhaust",
    shortLabel: "HVAC",
    nationalPath: "/services/kitchen-hvac",
    schemaName: "Commercial Kitchen HVAC and Exhaust",
  },
  "commercial-kitchen-equipment": {
    label: "Commercial kitchen equipment",
    shortLabel: "Equipment",
    nationalPath: "/services/commercial-kitchen-equipment",
    schemaName: "Commercial Kitchen Equipment Supply",
  },
  "commercial-kitchen-fit-out": {
    label: "Commercial kitchen fit-out",
    shortLabel: "Fit-out",
    nationalPath: "/services/commercial-kitchen-fit-out",
    schemaName: "Commercial Kitchen Fit-Out",
  },
};

export const EQUIPMENT_LINKS = [
  { href: "/equipment", label: "Equipment guides" },
  { href: "/equipment/cooking", label: "Cooking line" },
  { href: "/equipment/refrigeration", label: "Refrigeration" },
  { href: "/equipment/prep", label: "Prep equipment" },
  { href: "/equipment/warewash", label: "Warewash" },
] as const;

export const REGION_LABELS: Record<LocationRegion, string> = {
  west: "West",
  north: "North",
  south: "South",
  east: "East",
  central: "Central",
};

export const REGION_ORDER: LocationRegion[] = [
  "west",
  "north",
  "south",
  "east",
  "central",
];

export function cityPath(slug: string) {
  return `/locations/${slug}`;
}

export function cityServicePath(slug: string, service: ServiceSlug) {
  return `/locations/${slug}/${service}`;
}

export function whatsappForCity(cityName: string, service?: string) {
  if (service) {
    return `Hi! I'd like to discuss ${service} in ${cityName} with Kitchen Pulse.`;
  }
  return `Hi! I'd like to discuss a commercial kitchen project in ${cityName} with Kitchen Pulse.`;
}
