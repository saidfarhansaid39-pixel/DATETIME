# Phase 12 Implementation Report — Saudi Arabia Pilot (`ar-sa`)

Date: 2026-12-18
Status: Complete (Phase 12).

## Scope

Added `ar-sa` pilot market with controlled indexing and Saudi-localized Arabic key UI/messages for pilot surfaces.

## What changed

- `messages/ar-sa.json` (new): Saudi Arabic locale catalog (Saudi/UAE-neutral Arabic base adapted with Saudi-focused hero/holidays/currency copy).
- `src/i18n/locale-registry.ts`: activated `ar-sa` (`ar-SA`, rtl, SAR, DD/MM/YYYY, 12h, Sunday week start, Asia/Riyadh).
- `src/i18n/pilot-policy.ts`: added `ar-sa` pilot allowlist (Riyadh/Saudi-focused core pages).
- Tests updated: registry, seo-helpers, pilot-policy.

## Verification

- Tests: **10 files passed, 53 tests passed** (transient OOM on first attempts; passing run recorded).
- Typecheck: `npx tsc --noEmit` passed.
- Smoke: `/ar-sa` pilot pages indexable with `lang=ar-SA`, `dir=rtl`, and `ar-SA` hreflang; `/ar-sa/calculators/finance` `noindex,follow` with `ar-SA` hreflang omitted.

## Safety

- Existing locales unaffected.
- Non-pilot ar-sa pages are noindex and excluded from sitemap/hreflang.
- Full Saudi Arabic translation depth for all non-pilot templates remains pending; expand allowlist only after page-level localization.