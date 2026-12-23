# Phase 7 Implementation Report — France Pilot (`fr-fr`)

Date: 2026-12-18
Status: Complete (Phase 7).

## Scope

Added `fr-fr` as a pilot market using the established controlled pattern.

## What changed

- `messages/fr-fr.json` (new): France-localized French catalog (France/worldwide hero copy, jours fériés/fêtes légales wording).
- `src/i18n/locale-registry.ts`: activated `fr-fr` (`fr-FR`, EUR, DD/MM/YYYY, 24h, Monday week start, Europe/Paris).
- `src/i18n/pilot-policy.ts`: added `fr-fr` pilot allowlist (home, time/world-clock, time/timezone-converter, time/utc, converters/currency, holidays/today/upcoming/fr, calendar/on-this-day, weather/paris, time/city/paris, cities, countries, holidays, time).
- Tests updated: registry, seo-helpers, pilot-policy.

## Verification

- Tests: **10 files passed, 48 tests passed**.
- Typecheck: `npx tsc --noEmit` passed.
- Smoke: `/fr-fr` + pilot pages 200/indexable with `lang=fr-FR` and `fr-FR` hreflang; `/fr-fr/calculators/finance` `noindex,follow` with `fr-FR` hreflang omitted.

## Safety

- en/fr/ar/en-us/en-gb unaffected.
- fr-fr non-pilot pages are noindex and excluded from sitemap/hreflang.