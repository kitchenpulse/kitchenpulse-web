import type { MetadataRoute } from "next";

/**
 * Search and AI crawlers are welcome on every public page. Only the order API
 * is off limits. Each named bot gets its own group so the rule is explicit and
 * is not lost if the wildcard group changes later.
 */
const AI_AND_SEARCH_BOTS = [
  "GPTBot", // OpenAI training / general crawl
  "OAI-SearchBot", // ChatGPT search index
  "ChatGPT-User", // ChatGPT browsing on behalf of a user
  "PerplexityBot", // Perplexity index
  "Perplexity-User", // Perplexity browsing on behalf of a user
  "ClaudeBot", // Anthropic
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended", // Gemini / Vertex AI usage control token
  "Googlebot",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/support/admin"] },
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: ["/api/", "/support/admin"],
      })),
    ],
    sitemap: "https://kitchenpulse.in/sitemap.xml",
    host: "https://kitchenpulse.in",
  };
}
