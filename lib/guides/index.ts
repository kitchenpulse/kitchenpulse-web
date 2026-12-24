import type { Guide } from "./types";
import { cloudKitchenSetup } from "./content/cloud-kitchen-setup";
import { exhaustHvac } from "./content/exhaust-hvac";
import { equipmentChecklist } from "./content/equipment-checklist";
import { fitOutProcess } from "./content/fit-out-process";
import { cloudKitchenSetupCost } from "./content/cloud-kitchen-setup-cost";
import { licencesApprovals } from "./content/licences-approvals";
import { kitchenLayoutTypes } from "./content/kitchen-layout-types";
import { commercialRefrigerationGuide } from "./content/commercial-refrigeration-guide";
import { locationGuide } from "./content/location-guide";

export type { Guide, GuideBlock, GuideSection, GuideFaq } from "./types";

export const SITE_URL = "https://kitchenpulse.in";

export const GUIDES: Guide[] = [
  cloudKitchenSetup,
  exhaustHvac,
  equipmentChecklist,
  fitOutProcess,
  cloudKitchenSetupCost,
  licencesApprovals,
  kitchenLayoutTypes,
  commercialRefrigerationGuide,
  locationGuide,
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

export function listGuideSlugs(): string[] {
  return GUIDES.map((g) => g.slug);
}

export function guidePath(slug: string) {
  return `/guides/${slug}`;
}

export function listGuidePaths(): string[] {
  return ["/guides", ...GUIDES.map((g) => guidePath(g.slug))];
}

/** Anchor id for a section heading. */
export function sectionId(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Remove inline [text](/path) link markup, leaving the text (for JSON-LD). */
export function stripLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\((\/[^)]*|https?:\/\/[^)\s]+)\)/g, "$1");
}
