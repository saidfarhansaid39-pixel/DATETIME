import { generateSitemaps } from "../sitemap";

const BASE_URL = "https://datetimefrom.com";

export async function GET() {
  const sitemaps = await generateSitemaps();
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemaps.map(
      ({ id }) =>
        `<sitemap><loc>${BASE_URL}/sitemap/${id}.xml</loc></sitemap>`
    ),
    "</sitemapindex>",
  ].join("");

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
