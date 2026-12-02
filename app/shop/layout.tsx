import type { Metadata } from "next";
import JsonLdScript from "@/components/locations/JsonLdScript";
import {
  STORE_LOGO_URL,
  STORE_META_DESCRIPTION,
  STORE_NAME,
  STORE_NAME_BY,
} from "@/lib/shop/config";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/shop/pp-icon.svg", type: "image/svg+xml" },
      { url: "/shop/pp-icon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/shop/pp-icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

const storeSchema = {
  "@context": "https://schema.org",
  "@type": ["Store", "Organization"],
  name: STORE_NAME,
  legalName: STORE_NAME_BY,
  url: "https://kitchenpulse.in/shop",
  description: STORE_META_DESCRIPTION,
  logo: STORE_LOGO_URL,
  image: STORE_LOGO_URL,
  parentOrganization: {
    "@type": "Organization",
    name: "Kitchen Pulse",
    url: "https://kitchenpulse.in",
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLdScript data={storeSchema} />
      {children}
    </>
  );
}
