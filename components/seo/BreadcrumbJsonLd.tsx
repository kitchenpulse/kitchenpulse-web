import JsonLdScript from "@/components/locations/JsonLdScript";
import { breadcrumbJsonLd, type Crumb } from "@/lib/schema";

/** Emits BreadcrumbList JSON-LD only (no visible markup change). */
export default function BreadcrumbJsonLd({ items }: { items: Crumb[] }) {
  return <JsonLdScript data={breadcrumbJsonLd(items)} />;
}
