# Technical Risk Report

Date: 2026-12-18 (read-only audit)

## Scope

Assessment of technical/SEO risks for evolving the existing en/fr/ar date-time site into a country-targeted global platform. No source code changed.

## Risk register

| ID | Risk | Severity | Evidence | Impact | Mitigation |
|---|---|---:|---|---|---|
| R1 | Country-locale expansion causes URL/canonical explosion | Critical | Current model is language-only (`en,fr,ar`); requested 12 locales incl. en-US/en-GB/en-CA/en-AU/en-IN | Duplicate/thin pages, crawl waste, diluted rankings, wrong hreflang | Additive rollout: keep existing `/en,/fr,/ar`; introduce country locales only for markets with localized content; use explicit hreflang clusters and canonicals; pilot 1-2 markets first. |
| R2 | Duplicate-intent city pages split ranking signals | High | `/time/city/[slug]`, `/current-time-in/[slug]`, `/what-time-is-it-in/[slug]` all exist and are sitemap-eligible patterns | Cannibalization, diluted backlinks/internal links | Choose primary URL per intent; canonical/redirect others after measuring GSC; keep old URLs live with 301 where safe. |
| R3 | Sitemap crawl-budget waste from very large programmatic surface | High | `src/app/sitemap.ts` includes 13k city pages x3 locales + 2k weather/current/what-time + sun/moon + compare/distance/etc. | Slow discovery of important pages, indexed low-value URLs | Segment sitemaps by type; include only 200/canonical/index-worthy URLs; noindex or remove thin variants; monitor index coverage. |
| R4 | Sitemap/index endpoint duplication/confusion | Medium | Manual `sitemap-index.xml/route.ts` + Next sitemap generation + proxy redirect `/sitemap.xml` -> `/sitemap-index.xml` | Wrong sitemap submitted, maintenance drift | Standardize one source of truth (recommend keep generated Next sitemap index/chunks and submit that canonical path; ensure single behavior in prod). |
| R5 | Missing `getAlternates()` on 12 pages | Medium | Static scan: 12 locale pages without `getAlternates()` | Inconsistent hreflang/canonical tags | Add `getAlternates(locale, path)` and localized metadata to those pages. |
| R6 | Partial localization (English-only body/metadata remnants) | High | Some pages still hardcoded English (e.g. older templates/bodies); working tree fixed key pages only | Weak relevance for fr/ar/market locales, poor UX | Prioritize top traffic templates (home, hubs, city time, weather, holidays, converters) for full translation and locale-formatted numbers/dates. |
| R7 | DB dependency fragility | High | Prisma/Postgres required by schema; prior `prisma db push` failed P1001; MatrixNavigation previously threw DB error | 500s/SSR failures, degraded pages | Keep DB optional with fallbacks; add health checks; run migrations in reachable env; monitor Prisma errors. |
| R8 | Live-data pages depend on third-party APIs | Medium | Open-Meteo, open.er-api, frankfurter, Nager, byabbe.se/on-this-day | Stale/empty content on upstream failure | Server-render with ISR + fallbacks/cache; show crawlable fallback copy; monitor upstream status/timeouts. |
| R9 | Build/CWV unknown for production | Medium | No production build/Lighthouse run in this audit (dev server active) | Regressions may ship unnoticed | Run `npm run build`, bundle analysis, Lighthouse mobile/desktop, CWV field monitoring after deploy. |
| R10 | Test coverage gaps for SEO/i18n routing | Medium | 6 Vitest tests; no e2e, no hreflang/canonical/sitemap/locale-redirect tests | Regressions in indexing/routing | Add tests for metadata alternates, sitemap URL validity, locale redirects, RTL, and key templates. |
| R11 | Global metadata English-centric | Low | Root layout metadata/OG locale is English (`en_US`) | Minor mixed signals | Keep global defaults but ensure per-page localized metadata/canonical/hreflang are correct (already mostly present). |
| R12 | Large client bundles on interactive pages | Medium | Charts/maps/widgets; leaflet/recharts deps | LCP/INP risk on mobile | Lazy-load heavy components, keep SSR shells, audit bundle per route. |

## Google-indexing critical issues (priority)

1. Duplicate-intent URL families (city time variants) without consolidation strategy.
2. Oversized sitemap/programmatic surface relative to unique value.
3. Incomplete localization on indexable pages for non-English locales.
4. Missing `getAlternates()` on 12 pages.
5. Sitemap endpoint duplication/operational ambiguity.

## Safe-upgrade constraints (must keep)

- Preserve existing `/en`, `/fr`, `/ar` URLs and content.
- Do not mass-rename routes; if needed, use 301 redirects + updated canonicals/sitemaps.
- Keep existing tool functionality and data.
- Roll out country locales incrementally behind content readiness.

## Recommended pre-implementation validation

- Export GSC top queries/pages by locale/country.
- Crawl site (Screaming Frog/Sitebulb equivalent) for canonicals/hreflang/duplicates.
- Run production build and Lighthouse on representative templates.
- Confirm deployed sitemap index URL and submitted property in Search Console.
