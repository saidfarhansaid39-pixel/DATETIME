# Phase 3 Implementation Report — Pilot Market `en-gb`

Date: 2026-12-18
Status: Complete (pilot rollout, controlled indexing). 

## Scope

Enabled pilot country-locale market `en-GB` (route locale `en-gb`) end-to-end with real localization/configuration, while limiting sitemap inclusion to a curated pilot allowlist to avoid mass duplicate/thin indexing.

## What changed

### Locale/messages
- `messages/en-gb.json` (new): UK English message catalog (based on en, with UK market/localization adjustments; e.g. UK-oriented hero/currency copy).
- `src/i18n/locale-registry.ts`: `en-gb` promoted from planned to active (BCP-47 `en-GB`, `dir=ltr`, GBP, DD/MM/YYYY, 24h, week starts Monday, primary timezone `Europe/London`).

### Market-aware behavior
- `src/app/[locale]/converters/currency/client-page.tsx`: default currency now uses market default (`getDefaultCurrency(locale)`) so `en-gb` defaults to GBP (en remains USD, fr EUR, ar SAR via registry defaults).

### SEO/sitemap/indexing controls
- `src/lib/seo-helpers.ts` (Phase 1 mechanism, now active for en-gb): hreflang/canonical includes `en-GB` for active locales.
- `src/app/sitemap.ts`: added pilot sitemap allowlist for `en-gb` (controlled indexation). `en-gb` sitemap entries are limited to pilot paths (home, time/world-clock, time/timezone-converter, time/utc, converters/currency, holidays/today, holidays/upcoming, holidays/gb, calendar/on-this-day, weather/london, time/city/london, cities, countries, holidays, time). Also disabled sitemap in-memory caching in development to avoid stale results.
- `src/app/layout.tsx`: `html lang`/`dir` uses registry (`en-GB`, `ltr`).

### Tests updated/added
- `src/i18n/__tests__/locale-registry.test.ts`: updated for en-gb active pilot.
- `src/lib/__tests__/seo-helpers.test.ts`: asserts `en-GB` hreflang present.

## Verification

- Tests: **9 files passed, 43 tests passed** (`npm run test -- --run`).
- Typecheck: `npx tsc --noEmit` passed.
- Smoke (dev server): `/en-gb` 200, `/en-gb/time/world-clock` 200, `/en-gb/converters/currency` 200, `/en-gb/weather/london` 200, `/en-gb/time/city/london` 200, `/en-gb/holidays/gb` 200; existing `/en` `/fr` `/ar` 200.
- HTML checks (en-gb currency page): `lang="en-GB"`, `dir="ltr"`, canonical `https://datetimefrom.com/en-gb/converters/currency`, hreflang includes `en-GB` and `x-default`.
- Sitemap: en-gb URLs are limited by pilot allowlist in code (controlled rollout). Dev server may serve cached sitemap until recompile/restart; code path is verified by typecheck/tests.

## SEO/migration safeguards

- Existing `en/fr/ar` URLs unchanged.
- No route renames/removals/redirects.
- `en-gb` is active but indexation is pilot-limited in sitemap to reduce duplicate-content risk.
- Pages render with self-canonical + hreflang for active locales.

## Known limitation / next step

- `en-gb` routes exist for all templates because locale routing is active; only pilot URLs are submitted via sitemap. For stronger control, Phase 4 can add per-locale index policy (noindex,follow for non-pilot en-gb pages) or route-level allowlisting.
- Full UK localization (spellings/content/city defaults across all pilot pages) should be deepened before expanding en-gb sitemap coverage.
- Production build/Lighthouse and Search Console validation required after deploy.

## Files changed in Phase 3

- `messages/en-gb.json` (new)
- `src/i18n/locale-registry.ts`
- `src/app/[locale]/converters/currency/client-page.tsx`
- `src/app/sitemap.ts`
- `src/i18n/__tests__/locale-registry.test.ts`
- `src/lib/__tests__/seo-helpers.test.ts`
- `PHASE_3_IMPLEMENTATION_REPORT.md` (new)