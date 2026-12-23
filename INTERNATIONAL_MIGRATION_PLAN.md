# International Migration Plan

Date: 2026-12-18
Status: Recommendation only (no source code changes made)

## Objective

Expand the existing en/fr/ar date-time site to target multiple countries independently (requested: `en-US, en-GB, en-CA, en-AU, fr-FR, de-DE, es-ES, it-IT, pt-BR, ar-SA, ja-JP, en-IN`) without damaging existing indexed URLs or working functionality.

## Current state (constraints)

- Existing locales/URLs: `/en/*`, `/fr/*`, `/ar/*` only (`next-intl`, `localePrefix: always`).
- Existing SEO: `getAlternates()` builds canonical/hreflang for configured locales + `x-default=/en`.
- Existing sitemap/robots already live-configured around this model.
- Large programmatic URL surface already exists (city/time/weather/holiday/compare/etc.).

## Recommended strategy (safest)

### 1) Preserve current locales as canonical language defaults

- Keep `/en`, `/fr`, `/ar` unchanged and indexable.
- Do **not** redirect `/en` to `/en-us` or `/fr` to `/fr-fr`.
- Treat current locales as language defaults in hreflang clusters during transition.

### 2) Add country locales additively (pilot first)

- Pilot phase (lowest risk): add `en-GB` or `en-US` (one market) and `fr-FR` as an alias-market only after content differentiation.
- Full requested set only after pilot validates indexing/CWV/content workflow.
- Implement as additional locale segments supported by next-intl (e.g. `/en-us/...`) while keeping existing `/en/...`.

Why additive: preserves existing indexed URLs, avoids redirect churn, and allows market-specific canonicals/hreflang.

### 3) Use a locale model that separates language and market

Recommended internal model:
- `language`: `en|fr|ar|de|es|it|pt|ja`
- `region`: `US|GB|CA|AU|IN|FR|DE|ES|IT|BR|SA|JP` (optional)
- `locale`: route locale (`en`, `fr`, `ar`, `en-US`, ...)

Routing rules:
- Existing: `en`, `fr`, `ar` remain valid.
- New: only approved country locales enabled.
- Default mapping for language-only entry can remain unchanged (`/` -> `/en`).

### 4) Canonical/hreflang strategy

For each page path family:
- Include every existing/active locale variant in `alternates.languages`.
- `x-default`: keep `/en/...` (or language-default equivalent) unless product chooses otherwise.
- Canonical: self-canonical per locale variant (`/en-us/...` canonicalizes to itself), not to `/en/...`, **only when content is market-localized**.
- If a country variant is only a thin copy of `/en/...`, do not launch it (or use noindex until localized) to avoid duplicates.

Hreflang values should use BCP-47 (`en-US`, `en-GB`, `fr-FR`, `ar-SA`, etc.).

### 5) Content differentiation required per market (minimum)

Before indexing a country locale:
- Localized UI/messages.
- Local date/time/number formats.
- Market examples (cities, holidays, currency defaults, DST/country references).
- Localized metadata/title/description/H1/FAQ where relevant.
- Currency/tax/holiday defaults aligned to market.

No "copy English and swap locale code" pages.

### 6) Sitemap strategy

- Keep one canonical sitemap index entry (`/sitemap-index.xml`) in robots and GSC.
- Split sitemap chunks by page type and/or locale market.
- Include only indexable, 200, self-canonical URLs.
- Do not include redirecting, noindex, or duplicate-intent alternates.
- Roll out new locale URLs in sitemap only after pages pass quality checks.

### 7) Rollout phases

**Phase A - Audit/plan (current)**
- No code changes. (This document)

**Phase B - Foundation (low-risk code)**
- Introduce locale config abstraction for language+region.
- Update `getAlternates()` to support BCP-47 locale tags and region locales.
- Add tests for hreflang/canonical/sitemap for existing locales (must remain unchanged).

**Phase C - Pilot market**
- Enable 1 English country locale (`en-GB` recommended; close to en, lower legal/content risk than US) + infrastructure.
- Localize top templates only: home, world clock, timezone converter, city time, weather, holidays today/upcoming, currency.
- Submit pilot sitemap segment; monitor GSC.

**Phase D - Scale markets**
- Add remaining requested locales in batches.
- Expand localization and market-specific content before enabling each locale in sitemap.

## File-level impact (when approved)

| Area | Files likely affected | Change | Risk |
|---|---|---|---|
| Locale config | `src/i18n/request.ts`, `src/proxy.ts` | Add locale definitions/mapping for country locales; preserve en/fr/ar | Routing/regression for existing URLs |
| SEO alternates | `src/lib/seo-helpers.ts`, page metadata calls | Generate BCP-47 hreflang clusters incl. existing + new locales | Wrong hreflang/canonicals |
| Layout/metadata | `src/app/layout.tsx`, locale layouts | Handle locale tags (`en-US`) for `<html lang>`, OG locale, formatting | Minor SEO/UX |
| Translations | `messages/*.json` (+new locale files) | Add market message catalogs | Missing keys/runtime errors |
| Sitemap | `src/app/sitemap.ts`, sitemap index route | Include new locale URLs in controlled batches | Crawl bloat/index noise |
| Templates | high-traffic `page.tsx`/`client-page.tsx` files | Market-specific copy/defaults/formatting | Content quality/duplication |
| Tests | `src/lib/__tests__/*`, new tests | hreflang/canonical/sitemap/redirect tests | Prevent regressions |

## SEO impact

- Positive: market-specific relevance, better SERP matching for country queries, improved CTR with localized snippets.
- Negative if mishandled: duplicate English pages (en/en-US/en-GB/en-CA/en-AU/en-IN), hreflang conflicts, crawl waste, diluted authority.

## Migration risks

- URL explosion (3 locales -> 12+ locales = 4x+ pages).
- Thin/duplicate market pages.
- Wrong canonical/hreflang mapping.
- Translation debt and inconsistent UX.
- Build time / sitemap size growth.

## Testing requirements (before any rollout)

- Unit: `getAlternates()` outputs correct canonical + hreflang + x-default for legacy and new locales.
- Integration: sitemap contains only canonical 200 URLs; no duplicates; locale count expected.
- E2E/smoke: `/en`, `/fr`, `/ar` unchanged; new locale routes render correct lang/dir/hreflang/canonical.
- SEO crawl: validate hreflang pairs/return tags, canonicals, indexability.
- CWV: Lighthouse on mobile for top templates in pilot locale.
- GSC: monitor indexing, duplicate/canonical reports, hreflang issues, impressions by country.

## Recommended decision gate

Do not enable a new country locale in sitemap until:
1. Existing `/en/fr/ar` regression tests pass.
2. Pilot locale pages have real localization (not copy-paste).
3. Hreflang/canonical/sitemap validation passes.
4. Search Console property/process is ready. 

## Specific recommendation for requested locales

- **Keep now:** `en`, `fr`, `ar`.
- **Pilot first:** `en-GB` (or `en-US`), then `fr-FR` if French market content is localized.
- **Phase after pilot:** `en-CA`, `en-AU`, `en-IN` (only with market-specific content; avoid duplicate English clones).
- **New languages/markets:** `de-DE`, `es-ES`, `it-IT`, `pt-BR`, `ar-SA`, `ja-JP` require full translation + locale formatting + content QA before indexing.
