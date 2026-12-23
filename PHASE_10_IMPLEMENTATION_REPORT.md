# Phase 10 Implementation Report — Italy Pilot (`it-it`)

Date: 2026-12-18
Status: Complete (Phase 10).

## Scope

Added `it-it` pilot market with controlled indexing and Italian-localized key UI/messages for pilot surfaces.

## What changed

- `messages/it-it.json` (new): Italian locale catalog (key nav/home/time/converters/weather/holidays/calendar/tool labels localized for pilot pages).
- `src/i18n/locale-registry.ts`: activated `it-it` (`it-IT`, EUR, DD/MM/YYYY, 24h, Monday start, Europe/Rome).
- `src/i18n/pilot-policy.ts`: added `it-it` pilot allowlist (Rome/Italy-focused core pages).
- Tests updated: registry, seo-helpers, pilot-policy.

## Verification

- Tests: **10 files passed, 51 tests passed**.
- Typecheck: `npx tsc --noEmit` passed.
- Smoke: `/it-it` pilot pages indexable with `lang=it-IT` and `it-IT` hreflang; `/it-it/calculators/finance` `noindex,follow` with `it-IT` hreflang omitted.

## Safety

- Existing locales unaffected.
- Non-pilot it-it pages are noindex and excluded from sitemap/hreflang.
- Full Italian translation for all non-pilot templates remains pending; expand allowlist only after page-level localization.