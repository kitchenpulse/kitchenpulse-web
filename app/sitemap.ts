import type { MetadataRoute } from "next";
import { EQUIPMENT_PATHS } from "@/lib/equipment/data";
import { GUIDES, guidePath } from "@/lib/guides";
import { listLocationPaths } from "@/lib/locations";
import { listExtraPaths } from "@/lib/locations/extra";
import { allCategories, allProducts } from "@/lib/shop/data";
import { allBrands } from "@/lib/shop/storefront";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://kitchenpulse.in";
  const lastModified = new Date();

  const core: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/about`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/MainSection`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/services`, lastModified, changeFrequency: "weekly", priority: 0.85 },
    {
      url: `${base}/services/fnb-launch-consulting`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/services/commercial-kitchen-fit-out`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/services/commercial-kitchen-equipment`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/services/kitchen-hvac`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    { url: `${base}/testimonials`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/catalogue`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/shipping-policy`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/refund-policy`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/terms`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.4 },
  ];

  const equipment: MetadataRoute.Sitemap = EQUIPMENT_PATHS.map((path) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: path === "/equipment" ? 0.85 : 0.75,
  }));

  const locations: MetadataRoute.Sitemap = [...listLocationPaths(), ...listExtraPaths()].map((path) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority:
      path === "/locations" ? 0.8 : path.split("/").length === 3 ? 0.8 : 0.75,
  }));

  const guides: MetadataRoute.Sitemap = [
    {
      url: `${base}/guides`,
      lastModified: new Date(
        Math.max(...GUIDES.map((g) => new Date(g.dateModified).getTime())),
      ),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    ...GUIDES.map((g) => ({
      url: `${base}${guidePath(g.slug)}`,
      lastModified: new Date(g.dateModified),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  const shop: MetadataRoute.Sitemap = [
    { url: `${base}/shop`, lastModified, changeFrequency: "daily" as const, priority: 0.85 },
    ...allCategories()
      .filter((c) => c.count > 0)
      .map((c) => ({
        url: `${base}/shop/category/${c.slug}`,
        lastModified,
        changeFrequency: "weekly" as const,
        priority: c.parent ? 0.65 : 0.75,
      })),
    ...allBrands().map((b) => ({
      url: `${base}/shop/brand/${b.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...allProducts().map((p) => ({
      url: `${base}/shop/${p.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];

  return [...core, ...equipment, ...locations, ...guides, ...shop];
}
