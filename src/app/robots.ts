import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /api/ serves internal endpoints; /*? blocks crawling of user-specific
      // and share/filter query states (wall-clock, countdown, plan, facets).
      disallow: ["/api/", "/*?"],
    },
    sitemap: "https://datetimefrom.com/sitemap-index.xml",
  };
}
