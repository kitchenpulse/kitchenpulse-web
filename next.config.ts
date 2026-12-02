import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Shop catalogue is read from disk at runtime; make sure it ships with the functions.
  outputFileTracingIncludes: {
    "/shop/**": ["./data/shop/**"],
    "/api/orders": ["./data/shop/**"],
    "/sitemap.xml": ["./data/shop/**"],
  },
  async redirects() {
    return [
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
    ];
  },
};

export default nextConfig;
