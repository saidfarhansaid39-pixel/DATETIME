# Phase 4 Implementation Report — UK Pilot Deepening + Index Policy

Date: 2026-12-18
Status: Complete (Phase 4).

## Scope

Deepened the `en-gb` pilot and added a per-locale index policy so non-pilot `en-gb` pages are `noindex,follow` (routable but not indexed), reducing duplicate/thin-content risk.

## What changed

### Shared pilot/index policy
- `src/i18n/pilot-policy.ts` (new): centralized pilot allowlist and helpers (`isPilotLimitedLocale`, `isIndexableLocalePath`).
- `src/app/sitemap.ts`: uses shared pilot policy for sitemap inclusion (en-gb remains pilot-limited).
- `src/lib/seo-helpers.ts`: added `getRobotsForLocalePath()` for pilot-limited locales.
- `src/components/shared/info-page.tsx`: `infoMetadata()` now applies locale/path robots policy automatically.
- `src/app/[locale]/layout.tsx`: default robots for pilot-limited locales set to `noindex,follow` (baseline). Pilot pages override to index.

### Pilot page overrides (explicit indexable where allowed)
- `src/app/[locale]/page.tsx` (home)
- `src/app/[locale]/time/page.tsx`
- `src/app/[locale]/time/world-clock/page.tsx`
- `src/app/[locale]/time/timezone-converter/page.tsx`
- `src/app/[locale]/time/utc/page.tsx`
- `src/app/[locale]/converters/currency/page.tsx`
- `src/app/[locale]/holidays/page.tsx`
- `src/app/[locale]/holidays/today/page.tsx`
- `src/app/[locale]/holidays/upcoming/page.tsx`
- `src/app/[locale]/holidays/[country]/page.tsx` (template; indexable only for allowed path e.g. `/holidays/gb`)
- `src/app/[locale]/calendar/on-this-day/page.tsx`
- `src/app/[locale]/weather/[city]/page.tsx` (template; indexable only for allowed path e.g. `/weather/london`)
- `src/app/[locale]/time/city/[slug]/page.tsx` (template; indexable only for allowed path e.g. `/time/city/london`)
- `src/app/[locale]/cities/page.tsx`
- `src/app/[locale]/countries/page.tsx`

## Verification

- Tests: **10 files passed, 45 tests passed**.
- Typecheck: `npx tsc --noEmit` passed.
- Robots smoke (dev):
  - `/en-gb/converters/currency` -> index,follow (pilot)
  - `/en-gb/time/city/london` -> index,follow (pilot)
  - `/en-gb/time/city/paris` -> noindex,follow (non-pilot)
  - `/en-gb/calculators/finance` -> noindex,follow (non-pilot)
  - `/en/calculators/finance` -> index,follow (normal locale unaffected)
- Existing locales/pages still 200.

## SEO impact

- Prevents mass indexing of duplicate en-gb pages outside the pilot allowlist.
- Keeps pilot pages indexable with self-canonical + hreflang.
- Preserves existing en/fr/ar indexing behavior.

## Remaining limitations

- en-gb non-pilot pages still exist and carry hreflang alternates (but noindex). Acceptable interim; can be tightened later by omitting non-indexable locales from alternates on those pages.
- UK content depth is still limited to pilot pages/templates; expand only with real localized content before adding sitemap paths.
- Working tree contains prior uncommitted hardening changes from earlier session plus Phase 1-4 changes. No commit made. 

## Suggested Phase 5

- Expand UK pilot content (city/country defaults, UK holiday copy, metadata) for a small additional allowlist.
- Add alternate-hreflang filtering for noindex pilot locales (optional tightening).
- Run production build + Lighthouse + GSC validation after deploy.