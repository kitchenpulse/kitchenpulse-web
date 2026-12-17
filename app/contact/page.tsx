import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ContactSection from "@/components/Contact/Contact";

export const metadata: Metadata = {
  title: "Contact Kitchen Pulse | Get a Quote for Your Kitchen",
  description:
    "Request a quote for commercial kitchen fit-out, equipment or HVAC. Email info@kitchenpulse.in, call +91 91676 36653 or WhatsApp. Our team works across India.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Kitchen Pulse | Get a Quote for Your Kitchen",
    description:
      "Email info@kitchenpulse.in or call +91 91676 36653. Registered office: Kamothe, Panvel, Raigad, Maharashtra — pan-India kitchen setup support.",
    url: "https://kitchenpulse.in/contact",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Contact Kitchen Pulse",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Kitchen Pulse | Get a Quote for Your Kitchen",
    description:
      "Talk to Kitchen Pulse about restaurant or cloud kitchen setup across India.",
    images: ["/og-image.jpg"],
  },
};

export default function ContactPage() {
  return (
    <main className="w-full">
      <BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]} />
      <ContactSection />
    </main>
  );
}
