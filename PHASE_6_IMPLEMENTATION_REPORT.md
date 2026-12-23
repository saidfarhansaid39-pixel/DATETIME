# Phase 6 Implementation Report — US Pilot (`en-us`)

Date: 2026-12-18
Status: Complete (Phase 6).

## Scope

Added `en-us` as a second pilot market using the same controlled pattern as `en-gb` (real locale catalog, market defaults, pilot-limited sitemap/indexing, hreflang tightening).

## What changed

- `messages/en-us.json` (new): US English message catalog with US-market copy (US/worldwide hero, US holidays wording, USD-first currency copy).
- `src/i18n/locale-registry.ts`: activated `en-us` (`en-US`, `ltr`, USD, `MM/DD/YYYY`, 12h, week starts Sunday, US time zones).
- `src/i18n/pilot-policy.ts`: added `en-us` pilot allowlist (home, time/world-clock, time/timezone-converter, time/utc, converters/currency, holidays/today, holidays/upcoming, holidays/us, calendar/on-this-day, weather/new-york, time/city/new-york, cities, countries, holidays, time).
- Tests updated: `src/i18n/__tests__/locale-registry.test.ts`, `src/lib/__tests__/seo-helpers.test.ts`, `src/i18n/__tests__/pilot-policy.test.ts`.

## Verification

- Tests: **10 files passed, 47 tests passed**.
- Typecheck: `npx tsc --noEmit` passed.
- Smoke (dev):
  - `/en-us` indexable, `lang=en-US`, en-US+en-GB hreflang present.
  - `/en-us/weather/new-york` indexable, en-US hreflang present, en-GB omitted (not in GB pilot).
  - `/en-us/time/city/new-york` indexable.
  - `/en-us/holidays/us` indexable.
  - `/en-us/calculators/finance` `noindex,follow`, en-US/en-GB hreflang omitted.
  - `/en-gb` still indexable with en-US+en-GB hreflang.

## SEO safeguards

- No existing en/fr/ar URL changes.
- en-us routes routable; non-pilot paths noindex,follow and excluded from sitemap/hreflang.
- Market defaults differentiate behavior (USD/MM-DD-YYYY/12h/week-start-Sunday).

## Next steps

- Deepen US pilot content (federal holidays, US city pages, metadata).
- Repeat for next market only with real localized content.