import type { Metadata } from "next";
import GuidesIndexView from "@/components/guides/GuidesIndexView";
import { buildPageMetadata } from "@/lib/locations/metadata";

export const metadata: Metadata = buildPageMetadata(
  "Commercial Kitchen Guides for Restaurants & Cloud Kitchens in India",
  "Buyer guides for restaurants and cloud kitchens in India: setup and costs, kitchen exhaust and HVAC, equipment and refrigeration, layout types, licences and approvals, choosing a location and how a fit-out project works.",
  "/guides",
);

export default function GuidesPage() {
  return <GuidesIndexView />;
}
