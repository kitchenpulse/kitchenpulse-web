import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import Navbar from "../components/Navbar";
import "./globals.css";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import StickyWhatsApp from "@/components/ui/StickyWhatsApp";

// Brand fonts, self-hosted by next/font (replaces render-blocking Google Fonts
// @imports). Geist was loaded before but never applied by any style.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://kitchenpulse.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kitchen Pulse | Turnkey F&B Kitchen Setup & Scale Across India",
    template: "%s | Kitchen Pulse",
  },
  description:
    "One partner for restaurant and cloud kitchen setup — civil, HVAC, equipment, staffing and aggregator growth. Our own team on site across India.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Kitchen Pulse",
    title: "Kitchen Pulse | Turnkey F&B Kitchen Setup & Scale Across India",
    description:
      "One partner for restaurant & cloud kitchen setup — real estate, civil, HVAC, equipment, staffing & aggregator growth across India.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Kitchen Pulse",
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
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "6JeX46vDg4Y2kxq41OFyif48RxpOSZ_PSxeopScURuM",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: "dark" }}>
      <body
        className={`${playfair.variable} ${dmSans.variable} antialiased bg-background text-foreground`}
      >
        <JsonLd />
        <Navbar />
        {children}
        <Footer />
        <StickyWhatsApp />
      </body>
    </html>
  );
}
