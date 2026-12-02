import type { Metadata } from "next";
import GuidesIndexView from "@/components/guides/GuidesIndexView";
import { buildPageMetadata } from "@/lib/locations/metadata";

export const metadata: Metadata = buildPageMetadata(
  "Commercial Kitchen Guides for Restaurants & Cloud Kitchens in India",
  "Buyer guides on cloud kitchen setup, kitchen exhaust and HVAC, equipment checklists and how a commercial kitchen fit-out project works in India.",
  "/guides",
);

export default function GuidesPage() {
  return <GuidesIndexView />;
}
