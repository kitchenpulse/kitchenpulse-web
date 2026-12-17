import type { Metadata } from "next";
import HeroSection from "@/components/HeroPage/HeroSection";
import ServicesSection from "@/components/HeroPage/ServicesSection";
import WhyChooseSection from "@/components/HeroPage/WhyChooseSection";
import HomeShopStrip from "@/components/shop/HomeShopStrip";
import HomeExplore from "@/components/internal-links/HomeExplore";
import JsonLdScript from "@/components/locations/JsonLdScript";
import { faqPageJsonLd } from "@/lib/schema";
import { HOME_FAQS } from "@/lib/faqs";

export const metadata: Metadata = {
  title: {
    absolute: "Kitchen Pulse | Commercial Kitchen Vendor: Fit-Out, Equipment & HVAC",
  },
  description:
    "Commercial kitchen vendor for restaurants, hotels and cloud kitchens across India: fit-out, equipment and kitchen HVAC by our own team on site. Request a quote.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Kitchen Pulse | Turnkey F&B Kitchen Setup & Scale Across India",
    description:
      "One partner for restaurant & cloud kitchen setup — real estate, civil, HVAC, equipment, staffing & aggregator growth across India.",
    url: "https://kitchenpulse.in/",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Kitchen Pulse — turnkey F&B kitchen setup across India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kitchen Pulse | Turnkey F&B Kitchen Setup & Scale Across India",
    description:
      "One partner for restaurant & cloud kitchen setup across India.",
    images: ["/og-image.jpg"],
  },
};

export default function Home() {
  return (
    <main className="w-full">
      <HeroSection />
      <HomeShopStrip />
      <ServicesSection />
      <WhyChooseSection />
      <JsonLdScript data={faqPageJsonLd(HOME_FAQS)} />
      <HomeExplore />
    </main>
  );
}
