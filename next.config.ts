import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Shop categories that were merged into another one when the catalogue was re-mapped.
// slug -> destination category slug (null = the store home).
const categoryRedirects: Record<string, string | null> = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "shop", "category-redirects.json"), "utf8"),
);
// Retired food products and brands that no longer have any products in the store.
const retiredProducts: string[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "shop", "retired-products.json"), "utf8"),
);
const retiredBrands: string[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "shop", "retired-brands.json"), "utf8"),
);
// Product URLs from the first catalogue import whose duplicate listing was merged
// into the same model under a new slug on 2 Dec 2026. Old slug -> current slug.
const productSlugRedirects: Record<string, string> = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "data", "shop", "product-slug-redirects.json"), "utf8"),
);

const nextConfig: NextConfig = {
  images: {
    // Serve AVIF where the browser supports it, otherwise WebP.
    formats: ["image/avif", "image/webp"],
    // Cache optimized images for 31 days (sources are not content-hashed).
    minimumCacheTTL: 2678400,
    // Fewer candidate widths keeps the srcset that next/image inlines (and
    // repeats in the RSC payload) much shorter on listing pages with 24 cards.
    imageSizes: [64, 128, 256, 384],
    deviceSizes: [640, 828, 1080, 1440, 1920],
  },
  async headers() {
    const assetCache = [
      { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
    ];
    return [
      { source: "/shop-img/:path*", headers: assetCache },
      { source: "/assets/:path*", headers: assetCache },
      { source: "/brands/:path*", headers: assetCache },
      { source: "/shop/:file(pp-icon[^/]*)", headers: assetCache },
      // Shop listing pages (/shop, /shop/category/*, /shop/brand/*) read
      // searchParams for filters, so Next marks them dynamic (no-store). They
      // only render catalogue data, so let Vercel's CDN cache them for an hour
      // and serve stale while revalidating. `vercel.json` would override the
      // header for every visitor, so scope it to CDN responses only.
      // Product pages (/shop/<slug>) are ISR already and keep their own headers.
      {
        source: "/shop",
        headers: [
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/shop/:kind(category|brand)/:slug",
        headers: [
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },

  // Shop catalogue is read from disk at runtime; make sure it ships with the functions.
  outputFileTracingIncludes: {
    "/shop/**": ["./data/shop/**"],
    "/api/orders": ["./data/shop/**"],
    "/sitemap.xml": ["./data/shop/**"],
  },
  async redirects() {
    return [
      ...Object.entries(categoryRedirects).map(([from, to]) => ({
        source: `/shop/category/${from}`,
        destination: to ? `/shop/category/${to}` : "/shop",
        permanent: true,
      })),
      ...retiredProducts.map((slug) => ({
        source: `/shop/${slug}`,
        destination: "/shop",
        permanent: true,
      })),
      ...Object.entries(productSlugRedirects).map(([from, to]) => ({
        source: `/shop/${from}`,
        destination: `/shop/${to}`,
        permanent: true,
      })),
      ...retiredBrands.map((slug) => ({
        source: `/shop/brand/${slug}`,
        destination: "/shop",
        permanent: true,
      })),
      // Page renamed when the consulting service was broadened; the old URL
      // was in an earlier sitemap and now returns 404.
      {
        source: "/services/cloud-kitchen-consulting",
        destination: "/services/fnb-launch-consulting",
        permanent: true,
      },
      // Common legacy / guessed aliases that would otherwise 404.
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/index", destination: "/", permanent: true },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/products", destination: "/equipment", permanent: true },
      { source: "/locations/index", destination: "/locations", permanent: true },
      // Old URL seen in Search Console; /services is the closest live page.
      { source: "/kitchen_pro", destination: "/services", permanent: true },
      { source: "/kitchen_pro/", destination: "/services", permanent: true },
      // Favicon sizes requested by crawlers/browsers that the site does not ship.
      { source: "/favicon-64x64.png", destination: "/favicon-32x32.png", permanent: true },
      { source: "/favicon-180x180.png", destination: "/apple-touch-icon.png", permanent: true },
    ];
  },
};

export default nextConfig;
