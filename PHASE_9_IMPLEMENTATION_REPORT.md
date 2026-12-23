# Phase 9 Implementation Report — Spain Pilot (`es-es`)

Date: 2026-12-18
Status: Complete (Phase 9).

## Scope

Added `es-es` pilot market with controlled indexing and Spanish-localized key UI/messages for pilot surfaces.

## What changed

- `messages/es-es.json` (new): Spanish locale catalog (key nav/home/time/converters/weather/holidays/calendar/tool labels localized for pilot pages).
- `src/i18n/locale-registry.ts`: activated `es-es` (`es-ES`, EUR, DD/MM/YYYY, 24h, Monday start, Europe/Madrid).
- `src/i18n/pilot-policy.ts`: added `es-es` pilot allowlist (Madrid/Spain-focused core pages).
- Tests updated: registry, seo-helpers, pilot-policy.

## Verification

- Tests: **10 files passed, 50 tests passed** (one transient OOM run was rerun with `NODE_OPTIONS=--max-old-space-size=4096`; passing run recorded).
- Typecheck: `npx tsc --noEmit` passed.
- Smoke: `/es-es` pilot pages indexable with `lang=es-ES` and `es-ES` hreflang; `/es-es/calculators/finance` `noindex,follow` with `es-ES` hreflang omitted. Existing locales (`en,fr,ar,en-gb,en-us,fr-fr,de-de`) returned 200.

## Safety

- Existing locales unaffected.
- Non-pilot es-es pages are noindex and excluded from sitemap/hreflang.
- Full Spanish translation for all non-pilot templates remains pending; expand allowlist only after page-level localization.