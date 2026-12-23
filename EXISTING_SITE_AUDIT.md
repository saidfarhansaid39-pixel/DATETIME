# Existing Site Audit

Date: 2026-12-18 (local audit)
Scope: Read-only codebase audit (no source-code changes made). Dev server was already running on `http://localhost:3000` during audit.

## 1. Framework and technologies

- Framework: Next.js App Router (`next` ^16.2.6), React 19.2.6, TypeScript 5. Source: `package.json`.
- i18n: `next-intl` ^4.13.0 with locale segment `[locale]`; locales configured as `en`, `fr`, `ar`; default `en`. Source: `src/i18n/request.ts`, `src/proxy.ts`.
- Routing/middleware: Next 16 `src/proxy.ts` (proxy convention) wraps `next-intl` middleware; `localePrefix: "always"`. `/sitemap.xml` is 308-redirected to `/sitemap-index.xml` in proxy.
- Styling/UI: Tailwind CSS v4 (`@tailwindcss/postcss`), Radix UI primitives, custom UI components in `src/components/ui`, icons `lucide-react`, charts `recharts`.
- Data/storage: Prisma 6.6.0 + `@prisma/client` with PostgreSQL datasource (`prisma/schema.prisma`); `.env` present locally (gitignored per project context). `@upstash/redis` dependency present.
- Utilities/libs: `date-fns`, `react-leaflet`/`leaflet`, `@tanstack/react-query` (dependency), custom timezone/astronomy/holiday/weather/currency services under `src/lib`.
- Tests: Vitest 4 (`vitest run`), Testing Library + jsdom. 6 test files found.
- Build scripts: `dev`, `build`, `start`, `lint`, `test`. No CI config audited.

## 2. Existing application architecture

- App Router root: `src/app/layout.tsx` provides global HTML shell (`lang={locale}`, `dir=rtl` for Arabic), global metadata, JSON-LD (Organization/WebSite), manifest/theme, SW registration, `NextIntlClientProvider`.
- Locale layout: `src/app/[locale]/layout.tsx` renders Navbar + main + Footer.
- Root route: `src/app/page.tsx` redirects `/` -> `/${defaultLocale}` (`/en`).
- Route model: mostly server `page.tsx` files exporting `generateMetadata`; interactive tools use `client-page.tsx` pattern. 105 locale page files under `src/app/[locale]`.
- API routes: 17 route handlers under `src/app/api` (exchange, holidays, weather, timezone, search, widgets, cities, history/on-this-day, holidays/ical).
- SEO layer: `src/lib/seo-helpers.ts` (`getAlternates`/canonical/hreflang/x-default), `src/lib/seo.ts` schema helpers, `src/app/sitemap.ts` + `src/app/sitemap-index.xml/route.ts`, `src/app/robots.ts`.
- Data layer: static curated data in `src/lib/data*`/`src/data/*`; Prisma models for country/region/city/timezone/language/holiday/calendar/search/layout/tool-mesh/weather/exchange/timezone cache.
- Matrix internal links: `src/components/mesh/MatrixNavigation.tsx` (DB-backed, now guarded with curated fallback in working tree).

## 3. Existing routes and URL structure

- Public locale routes (105 pages): home + tools/calculators/converters/timers/date/calendar/time/timezones/astronomy/weather/holidays/countries/cities/regions/languages/keyboards/compare/guides/widgets/api-docs.
- Programmatic routes: `/time/city/[slug]`, `/cities/[slug]`, `/countries/[slug]`, `/timezones/[slug]`, `/holidays/[country]`, `/holidays/[country]/[year]`, `/calendar/[year]`, `/calendar/[year]/[country]`, `/languages/[language]`, `/keyboards/[language]`, `/compare/cities/[pair]`, `/compare/countries/[pair]`, `/weather/[city]`, `/current-time-in/[slug]`, `/what-time-is-it-in/[slug]`, `/sun/[city]/[year]`, `/moon/[city]/[year]`, `/climate/[slug]`, `/geography/[slug]`, `/economy/[slug]`, `/distance/[cityA]/[cityB]`, `/holiday/[slug]`, `/regions/[code]`.
- Non-localized/system: `/` redirect, `/sitemap-index.xml`, `/sitemap/[id].xml` (Next sitemap route), `/robots.txt`, API routes.
- URL style: language-prefixed only (`/en/...`, `/fr/...`, `/ar/...`). No country-locale segments.

## 4. Existing language implementations (ar/fr/en)

- Configured locales: `en, fr, ar` (`src/i18n/request.ts`).
- Message catalogs: `messages/en.json`, `messages/fr.json`, `messages/ar.json` (all parse; large, ~700+ keys including newly added `toolExtras` in working tree).
- RTL: root `<html dir={locale === "ar" ? "rtl" : "ltr"}>`; Arabic locale works in layout.
- Locale switcher: `src/components/shared/language-switcher.tsx` (switches locale path).
- Translation coverage: navigation/common/tool namespaces exist; many pages use `getTranslations`/`useTranslations`. Some user-facing strings remain hardcoded English in page/client bodies (see SEO/content risks).

## 5. Existing SEO metadata

- Global metadata in `src/app/layout.tsx`: title template, description, keywords, OG/Twitter, robots index/follow, `metadataBase=https://datetimefrom.com`.
- 105/105 locale pages export `generateMetadata` (static scan).
- 93/105 locale pages call `getAlternates()` (static scan). 12 pages do not call `getAlternates()`.
- Canonical/hreflang helper: `getAlternates()` sets canonical for locale+path and `languages` alternates for all configured locales plus `x-default` -> default locale (`en`).
- JSON-LD: global Organization/WebSite in root layout; pages also add Breadcrumb/WebApplication/FAQ/Article etc via components/helpers.
- OG/Twitter image routes exist (`opengraph-image.tsx`, `twitter-image.tsx`).

## 6. Canonical URLs

- Canonical is generated per locale as `https://datetimefrom.com/{locale}{path}` by default (`src/lib/seo-helpers.ts`).
- `x-default` points to English URL for same path.
- No country-specific canonicals (no en-US/en-GB etc).
- Risk: duplicate/near-duplicate intent pages exist (`/time/city/[slug]`, `/current-time-in/[slug]`, `/what-time-is-it-in/[slug]`) with self-canonicals; this may split signals.

## 7. Hreflang implementation

- Implemented through Next metadata `alternates.languages` in `getAlternates()`.
- Covers configured locales (`en`, `fr`, `ar`) + `x-default`.
- Missing/uncertain on 12 pages that do not use `getAlternates()` (see SEO audit).
- No region variants (en-US/en-GB/...) configured.

## 8. Sitemap and robots.txt

- `src/app/robots.ts`: allows `/`, disallows `/api/`, `/_next/`; sitemap `https://datetimefrom.com/sitemap-index.xml`.
- `src/app/sitemap.ts`: dynamic sitemap builder with `generateSitemaps()` chunking (`CHUNK_SIZE=45000`), uses static path list + generated city/country/timezone/language/holiday/compare/sun-moon/distance/climate/geography/economy URLs for each locale.
- `src/app/sitemap-index.xml/route.ts`: manual sitemap index route serving `/sitemap/[id].xml` locs.
- `src/proxy.ts`: redirects `/sitemap.xml` to `/sitemap-index.xml`.
- Observed in local dev earlier: `/sitemap.xml` 308 -> `/sitemap-index.xml`, `/sitemap-index.xml` 200 XML, chunk routes 200.
- Risk: dual sitemap-index mechanisms (manual route + Next sitemap metadata behavior) can confuse maintenance; needs single-source confirmation in production.

## 9. Existing date/time tools

- Time: world clock, timezone converter, meeting planner, time difference, personal world clock, event announcer, DST changes, UTC, city time pages.
- Date/calendar: duration/age/business-days/date/weekday/week-number/time-duration/time-calculator/doomsday/date-pattern/age-seconds, monthly/printable/on-this-day/fun-holidays/months/days/events/year/country calendars.
- Astronomy: sunrise/sunset, moon phase, moon distance, eclipse, seasons, day-night map, night sky, meteor showers, planets, moonlight map, sun/moon yearly city pages.
- Other utilities: converters (currency/unit/temperature/roman), calculators (finance/health/math/education), timers/stopwatch/countdown/themed/new-year, weather, holidays, comparison, distance, widgets, API docs.

## 10. Existing database and APIs

- Prisma/Postgres schema includes Country/Region/City/Timezone/Language/Holiday/CalendarEvent/CurrencyRate/SearchEntry/SearchSession/Layout/Tool mesh/WeatherData/ExchangeRate/TimezoneInfo models.
- API routes present: exchange rates, holidays (+ical), timezone info, weather cities, history on-this-day, search (query/track/click/recent/popular), cities (slug/slugs), widgets (clock/countdown/weather).
- Known operational issue (from prior session): Neon DB push unreachable (`P1001`); DB-dependent features may degrade. MatrixNavigation now catches DB failures in working tree.
- Env/secrets: `.env` exists locally and is gitignored (per project state); `.env.example` exists.

## 11. Existing UI components

- Shared: navbar, footer, breadcrumbs, JSON-LD, language switcher, theme toggle, search, tool cards, error boundaries, etc. under `src/components/shared`.
- Domain: time/calendar/calculators/converters/astronomy/weather/holidays/mesh/seo components.
- UI primitives: Radix-based components under `src/components/ui`.
- Charts: Recharts; lazy wrapper added in working tree (`src/components/charts/lazy-recharts.tsx`).

## 12. Existing tests

- 6 test files: `src/app/api/search/__tests__/search.test.ts`, `src/data/__tests__/holidays.test.ts`, `src/lib/__tests__/astronomy.test.ts`, `src/lib/__tests__/seo-content.test.ts`, `src/lib/__tests__/timezone.test.ts`, `src/lib/__tests__/weather.test.ts`.
- No Playwright/Cypress/e2e tests found.
- No locale-routing/ hreflang/canonical/sitemap integration tests found.

## 13. Google indexing-related technical problems (observed)

- 12 locale pages lack `getAlternates()` (missing explicit hreflang/canonical metadata from helper).
- Some metadata/breadcrumb/body strings remain English-only in localized routes (weaker international relevance; partial hardening done in working tree).
- Duplicate-intent URL families: `/time/city/[slug]` vs `/current-time-in/[slug]` vs `/what-time-is-it-in/[slug]` (self-canonical each) can dilute signals.
- Sitemap contains very large URL surface (thousands of city/programmatic URLs x 3 locales); may waste crawl budget if pages are thin/duplicative.
- Sitemap architecture is slightly duplicated (manual sitemap-index route + Next sitemap generation + proxy redirect).
- `/sitemap.xml` is not a native sitemap file in this setup (redirected) — acceptable if Search Console uses sitemap-index, but should be documented.
- Dynamic data was client-fetched on key pages before working-tree fixes; live deployed state may differ from working tree.
- Root layout global metadata is English-centric (`locale: en_US`, English title/description) though page-level metadata exists.

## 14. Performance / Core Web Vitals risks

- Large programmatic page count and data loading can increase TTFB/build time.
- Recharts loaded on chart pages (mitigated in working tree by lazy client dynamic imports).
- `react-leaflet`/leaflet dependency exists (potential heavy bundle where used).
- `optimizePackageImports` only includes `lucide-react`, `date-fns`.
- No build/Lighthouse evidence captured in this audit (build not run because dev server uses `.next`).
- DB calls in MatrixNavigation can add latency/failure modes on DB issues (guarded in working tree).

## Working-tree note

The git worktree currently contains uncommitted SEO/i18n/perf hardening changes from this session (see `git status`). This audit describes the codebase as observed, including those uncommitted changes where relevant.
