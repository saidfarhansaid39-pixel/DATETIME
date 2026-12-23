# Phase 13-16 Implementation Report — Remaining Requested Markets

Date: 2026-12-18
Status: Complete (batch). All requested markets activated as controlled pilots.

## Scope

Activated remaining requested markets with the established safe pattern:
- real locale message catalogs (market-specific key copy)
- registry activation (BCP-47 hreflang/htmlLang/direction/defaults)
- pilot allowlists (indexable sitemap/hreflang only for curated paths)
- non-pilot routes remain `noindex,follow`

## Markets activated in this batch

- `ja-jp` (ja-JP, JPY, YYYY/MM/DD, 24h, Sunday, Asia/Tokyo) — Tokyo/Japan pilot paths
- `en-ca` (en-CA, CAD, YYYY-MM-DD, 12h, Sunday, America/Toronto/Vancouver) — Toronto/Canada pilot paths
- `en-au` (en-AU, AUD, DD/MM/YYYY, 12h, Monday, Australia/Sydney/Perth) — Sydney/Australia pilot paths
- `en-in` (en-IN, INR, DD/MM/YYYY, 12h, Monday, Asia/Kolkata) — Mumbai/India pilot paths

## Files changed

- `messages/ja-jp.json` (new)
- `messages/en-ca.json` (new)
- `messages/en-au.json` (new)
- `messages/en-in.json` (new)
- `src/i18n/locale-registry.ts` (activated 4 markets)
- `src/i18n/pilot-policy.ts` (added 4 pilot allowlists)
- `src/i18n/__tests__/locale-registry.test.ts`
- `src/lib/__tests__/seo-helpers.test.ts`
- `src/i18n/__tests__/pilot-policy.test.ts`

## Verification

- Tests: **10 files passed, 54 tests passed** (`npx vitest run --no-file-parallelism`; earlier parallel runs hit transient Node OOM on this machine).
- Typecheck: `npx tsc --noEmit` passed.
- Smoke:
  - `/ja-jp`, `/ja-jp/time/world-clock`, `/ja-jp/weather/tokyo`, `/ja-jp/time/city/tokyo`, `/ja-jp/holidays/jp` -> 200/indexable, `lang=ja-JP`
  - `/ja-jp/calculators/finance` -> `noindex,follow`
  - `/en-ca` + `/en-ca/time/city/toronto` -> 200/indexable `en-CA`
  - `/en-au` + `/en-au/weather/sydney` -> 200/indexable `en-AU`
  - `/en-in` + `/en-in/holidays/in` -> 200/indexable `en-IN`
  - `/en-in/calculators/finance` -> `noindex,follow`

## Final active locale set (all requested)

`en, fr, ar, en-us, en-gb, en-ca, en-au, en-in, fr-fr, de-de, es-es, it-it, pt-br, ar-sa, ja-jp` (15 active locales; 0 planned remaining).

## Safety notes

- Existing en/fr/ar URLs unchanged.
- All new locales are routable but non-pilot templates remain `noindex,follow` and excluded from sitemap/hreflang.
- Pilot pages are indexable and have self-canonical + locale hreflang cluster (indexable locales only) + `x-default=en`.
- Full per-locale translation depth for all templates is still pending; expand pilot allowlists only after real page-level localization.
- Production build + Lighthouse + Search Console/Bing validation still required after deploy.