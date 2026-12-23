# Existing SEO Audit

Date: 2026-12-18 (read-only audit)

## Summary

The site has a solid baseline (locale-prefixed routes, metadata API, canonical/hreflang helper, sitemap, robots, JSON-LD). Main risks are international-scope mismatch (language-only locales vs country-targeted ambition), duplicate-intent URL families, large sitemap surface, and uneven localization/metadata coverage.

## Metadata

- Global metadata: `src/app/layout.tsx` sets `metadataBase`, title template, English default title/description, OG/Twitter, robots index/follow.
- Page metadata coverage: 105/105 locale pages export `generateMetadata` (static scan).
- `getAlternates()` usage: 93/105 locale pages use it.
- Pages missing `getAlternates()` (12): `astronomy/day-night-map`, `astronomy/meteor-showers`, `astronomy/moonlight-map`, `astronomy/night-sky`, `astronomy/planets`, `calendar/days`, `calendar/fun-holidays`, `calendar/months`, `time/dst-changes`, `timezones/abbreviations`, `timezones/map`, `weather/forecast`.
- Impact: those pages may lack explicit hreflang/canonical alternates consistency (or rely on defaults inconsistently).

## Canonicals

- Helper (`src/lib/seo-helpers.ts`): canonical = `https://datetimefrom.com/{locale}{path}`; optional `canonicalPath` supported.
- Positive: canonical is locale-aware and consistent for pages using helper.
- Risk: duplicate-intent pages self-canonicalize separately:
  - `/time/city/[slug]`
  - `/current-time-in/[slug]`
  - `/what-time-is-it-in/[slug]`
  Also city weather/time overlaps can compete for similar queries.

## Hreflang

- Implemented via `alternates.languages` for `en`, `fr`, `ar` plus `x-default` -> `/en...`.
- No country-specific hreflang variants (`en-US`, `en-GB`, etc.).
- `x-default` is English default, which is reasonable for current 3-locale setup.
- Risk when expanding: adding country locales without a mapping strategy can create wrong hreflang clusters or duplicate English pages.

## Robots / crawl controls

- `src/app/robots.ts`: `allow: /`, `disallow: /api/, /_next/`, sitemap points to `https://datetimefrom.com/sitemap-index.xml`.
- No noindex rules found in page metadata by static scan (`robots` not detected in locale pages).
- API routes correctly disallowed by robots.

## Sitemap

- `src/app/sitemap.ts` builds URLs for all 3 locales; chunked with `generateSitemaps()` (`CHUNK_SIZE=45000`).
- Includes static + large programmatic sets (cities, weather, sun/moon, comparisons, distance, climate/geography/economy, holidays, etc.).
- `src/app/sitemap-index.xml/route.ts` manually returns sitemap index XML for generated chunk IDs.
- `src/proxy.ts` redirects `/sitemap.xml` -> `/sitemap-index.xml`.
- Observed local behavior (earlier): `/sitemap.xml` 308, `/sitemap-index.xml` 200 XML, `/sitemap/0.xml` 200.
- Risks:
  - Large URL volume may dilute crawl budget.
  - Potential maintenance confusion from dual index mechanisms.
  - Including thin/duplicate pages can reduce index quality.

## Structured data

- Global: Organization + WebSite JSON-LD in root layout.
- Page-level: BreadcrumbJsonLd/JsonLd/FAQ/HowTo/WebApplication used in many pages (including new working-tree pages).
- Risk: validate schema correctness in production (rich-result eligibility, duplicates/conflicts).

## Indexing / content quality risks

- Programmatic duplication: 3 city-time URL families + weather/city pages with similar intent.
- Language quality: some body copy/labels were English-only; working-tree pass localized key new tool UIs and several metadata/breadcrumb strings, but older pages likely still contain English-only body sections.
- Dynamic-data crawlability: improved in working tree for currency/weather/on-this-day (server-rendered initial data). Deployed version may still be client-only until deployed.
- Thin-page risk: many long-tail generated pages (distance/compare/sun-moon/current-time variants) may be low-unique-value without enriched localized content.

## International SEO readiness (current)

- Good base: locale segments, hreflang/canonical helper, localized metadata on many pages, RTL support.
- Missing for country targeting:
  - country-locale model (en-US/en-GB/en-CA/en-AU/en-IN etc.)
  - market-specific content signals (local spelling/currency/date formats/examples)
  - country-specific canonicals/hreflang clusters
  - Search Console property/targeting per locale-market strategy

## Priority findings

1. **High:** Define country-locale URL strategy before adding 12 requested locales (avoid URL explosion/duplication).
2. **High:** Consolidate duplicate city-intent URL families (canonical/redirect/noindex strategy, with migration plan).
3. **High:** Ensure sitemap contains only index-worthy, 200, canonical URLs; keep `/sitemap-index.xml` as single submitted entry.
4. **Medium:** Add `getAlternates()` to the 12 missing pages.
5. **Medium:** Complete fr/ar body localization for high-traffic tools and top city/country templates.
6. **Medium:** Validate deployed SSR/ISR for live-data pages and CWV on mobile.

## Evidence (spot checks)

- `src/lib/seo-helpers.ts` builds canonical + hreflang + x-default.
- `src/app/robots.ts` points to sitemap-index and disallows API.
- `src/app/sitemap.ts` includes 3-locale large programmatic URL sets.
- `src/proxy.ts` redirects `/sitemap.xml` -> `/sitemap-index.xml`.
- Static scan: 105 pages with `generateMetadata`, 93 with `getAlternates`.
