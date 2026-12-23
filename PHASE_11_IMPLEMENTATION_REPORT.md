# Phase 11 Implementation Report — Brazil Pilot (`pt-br`)

Date: 2026-12-18
Status: Complete (Phase 11).

## Scope

Added `pt-br` pilot market with controlled indexing and Portuguese (Brazil)-localized key UI/messages for pilot surfaces.

## What changed

- `messages/pt-br.json` (new): Brazilian Portuguese locale catalog (key nav/home/time/converters/weather/holidays/calendar/tool labels localized for pilot pages).
- `src/i18n/locale-registry.ts`: activated `pt-br` (`pt-BR`, BRL, DD/MM/YYYY, 24h, Sunday week start, America/Sao_Paulo).
- `src/i18n/pilot-policy.ts`: added `pt-br` pilot allowlist (São Paulo/Brazil-focused core pages).
- Tests updated: registry, seo-helpers, pilot-policy.

## Verification

- Tests: **10 files passed, 52 tests passed**.
- Typecheck: `npx tsc --noEmit` passed.
- Smoke: `/pt-br` pilot pages indexable with `lang=pt-BR` and `pt-BR` hreflang; `/pt-br/calculators/finance` `noindex,follow` with `pt-BR` hreflang omitted.

## Safety

- Existing locales unaffected.
- Non-pilot pt-br pages are noindex and excluded from sitemap/hreflang.
- Full Brazilian Portuguese translation for all non-pilot templates remains pending; expand allowlist only after page-level localization.