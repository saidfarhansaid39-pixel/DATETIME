# Current URL Inventory

Source of truth: `src/app` route files (page.tsx/route.ts), `src/app/sitemap.ts`, `src/proxy.ts`, `src/i18n/request.ts`.

## Locale and routing

- Locales: `en`, `fr`, `ar` (default `en`).
- Prefix strategy: always prefixed (`/en/...`, `/fr/...`, `/ar/...`).
- Root: `/` -> 308/redirect to `/en` (via `src/app/page.tsx`).
- Middleware/proxy: `src/proxy.ts` applies next-intl locale routing; excludes `api`, `_next`, `_vercel`, static files; special-cases `/sitemap.xml` -> `/sitemap-index.xml`.

## Static locale pages (single page per locale)

| Path pattern | Notes |
|---|---|
| `/[locale]` | Home |
| `/[locale]/time` | Time hub |
| `/[locale]/time/world-clock` | Tool |
| `/[locale]/time/timezone-converter` | Tool |
| `/[locale]/time/meeting-planner` | Tool |
| `/[locale]/time/time-difference` | Tool |
| `/[locale]/time/personal-world-clock` | Tool |
| `/[locale]/time/event-announcer` | Tool |
| `/[locale]/time/dst-changes` | Tool |
| `/[locale]/time/utc` | Tool |
| `/[locale]/time/city` | City index |
| `/[locale]/date` | Date hub |
| `/[locale]/date/duration-calculator` | Tool |
| `/[locale]/date/age-calculator` | Tool |
| `/[locale]/date/business-days` | Tool |
| `/[locale]/date/date-calculator` | Tool |
| `/[locale]/date/weekday-calculator` | Tool |
| `/[locale]/date/week-number` | Tool |
| `/[locale]/date/time-duration` | Tool |
| `/[locale]/date/time-calculator` | Tool |
| `/[locale]/date/doomsday` | Tool |
| `/[locale]/date/date-pattern` | Tool |
| `/[locale]/date/age-seconds` | Tool |
| `/[locale]/calendar` | Calendar hub |
| `/[locale]/calendar/events` | Events |
| `/[locale]/calendar/monthly` | Tool |
| `/[locale]/calendar/printable` | Tool |
| `/[locale]/calendar/on-this-day` | Tool (server-rendered initial data in working tree) |
| `/[locale]/calendar/fun-holidays` | List |
| `/[locale]/calendar/months` | Reference |
| `/[locale]/calendar/days` | Reference |
| `/[locale]/calendar/holidays` | Holidays |
| `/[locale]/calculators` | Hub |
| `/[locale]/calculators/finance` | Tool |
| `/[locale]/calculators/health` | Tool |
| `/[locale]/calculators/math` | Tool |
| `/[locale]/calculators/education` | Tool |
| `/[locale]/converters` | Hub |
| `/[locale]/converters/unit` | Tool |
| `/[locale]/converters/currency` | Tool (server-rendered initial rates in working tree) |
| `/[locale]/converters/temperature` | Tool |
| `/[locale]/converters/roman-numerals` | Tool |
| `/[locale]/timers` | Hub |
| `/[locale]/timers/stopwatch` | Tool |
| `/[locale]/timers/timer` | Tool |
| `/[locale]/timers/countdown` | Tool |
| `/[locale]/timers/themed` | Tool |
| `/[locale]/timers/new-year` | Tool |
| `/[locale]/widgets` | Widgets |
| `/[locale]/widgets/embed` | Embed docs/snippets (working tree) |
| `/[locale]/api-docs` | Public API docs (working tree) |
| `/[locale]/countries` | Index |
| `/[locale]/cities` | Index |
| `/[locale]/timezones` | Index |
| `/[locale]/timezones/map` | Interactive map |
| `/[locale]/timezones/abbreviations` | Reference |
| `/[locale]/holidays` | Hub |
| `/[locale]/holidays/today` | Live list |
| `/[locale]/holidays/upcoming` | Live list |
| `/[locale]/astronomy` | Hub |
| `/[locale]/astronomy/moon-phase` | Tool |
| `/[locale]/astronomy/moon-distance` | Tool |
| `/[locale]/astronomy/sunrise-sunset` | Tool |
| `/[locale]/astronomy/eclipse` | Reference |
| `/[locale]/astronomy/seasons` | Reference |
| `/[locale]/astronomy/day-night-map` | Interactive map |
| `/[locale]/astronomy/night-sky` | Tool |
| `/[locale]/astronomy/meteor-showers` | Reference |
| `/[locale]/astronomy/planets` | Reference |
| `/[locale]/astronomy/moonlight-map` | Tool |
| `/[locale]/weather` | Hub |
| `/[locale]/weather/forecast` | Forecast |
| `/[locale]/languages` | Index |
| `/[locale]/keyboards` | Index |
| `/[locale]/compare` | Hub |
| `/[locale]/regions` | Index |
| `/[locale]/guides/dst` | Guide |
| `/[locale]/guides/leap-year` | Guide |
| `/[locale]/guides/timezone-anomalies` | Guide |
| `/[locale]/guides/timezones` | Guide |
| `/[locale]/guides/utc-vs-gmt` | Guide |
| `/[locale]/tools` | Tools index |

## Dynamic locale pages (programmatic)

| Path pattern | Param source / scale note |
|---|---|
| `/[locale]/time/city/[slug]` | City slugs (sitemap uses top 13,000 per locale) |
| `/[locale]/cities/[slug]` | City slugs |
| `/[locale]/current-time-in/[slug]` | City slugs (sitemap top 2,000) |
| `/[locale]/what-time-is-it-in/[slug]` | City slugs (sitemap top 2,000) |
| `/[locale]/weather/[city]` | City slugs (sitemap top 2,000) |
| `/[locale]/sun/[city]/[year]` | 300 cities x 2025-2027 in sitemap |
| `/[locale]/moon/[city]/[year]` | 300 cities x 2025-2027 in sitemap |
| `/[locale]/countries/[slug]` | Country slugs |
| `/[locale]/climate/[slug]` | Country slugs |
| `/[locale]/geography/[slug]` | Country slugs |
| `/[locale]/economy/[slug]` | Country slugs |
| `/[locale]/holidays/[country]` | Country codes |
| `/[locale]/holidays/[country]/[year]` | Country x 2026-2030 in sitemap |
| `/[locale]/calendar/[year]` | 2025-2028 in sitemap |
| `/[locale]/calendar/[year]/[country]` | Programmatic calendar/country |
| `/[locale]/timezones/[slug]` | Timezone slugs |
| `/[locale]/languages/[language]` | Language codes |
| `/[locale]/keyboards/[language]` | Language codes |
| `/[locale]/compare/cities/[pair]` | Top-city pairs (45 pairs) |
| `/[locale]/compare/countries/[pair]` | Selected country pairs (45 pairs) |
| `/[locale]/distance/[cityA]/[cityB]` | City pairs |
| `/[locale]/holiday/[slug]` | Holiday slugs from engine |
| `/[locale]/regions/[code]` | Region codes |

## API/system routes (non-locale)

| Route | Purpose |
|---|---|
| `/api/exchange/rates` | Currency rates |
| `/api/holidays` | Holiday lookup |
| `/api/holidays/ical` | iCal export |
| `/api/timezone/info` | Timezone info |
| `/api/weather/cities` | Batched city weather |
| `/api/history/on-this-day` | On-this-day events |
| `/api/search` | Search |
| `/api/search/track` | Search tracking |
| `/api/search/click` | Search click |
| `/api/search/recent` | Recent searches |
| `/api/search/popular` | Popular searches |
| `/api/cities/[slug]` | City lookup |
| `/api/cities/slugs` | City slugs |
| `/api/widgets/clock` | Clock widget |
| `/api/widgets/clock/[city]` | City clock widget |
| `/api/widgets/countdown` | Countdown widget |
| `/api/widgets/weather/[city]` | Weather widget |
| `/sitemap-index.xml` | Manual sitemap index route |
| `/sitemap.xml` (effective) | Redirects to `/sitemap-index.xml` via proxy |
| `/sitemap/[id].xml` | Next sitemap chunks (generateSitemaps) |
| `/robots.txt` | Robots metadata route |

## Sitemap inclusion (high level)

Sitemap builder (`src/app/sitemap.ts`) includes: static paths, top 13k city time pages, country pages, country holiday pages, timezone pages, language/keyboard pages, yearly calendars (2025-2028), country holiday years (2026-2030), city compare pairs, country compare pairs, holiday slugs, top 2k weather/current-time/what-time-is-it-in, sun/moon for 300 cities x 2025-2027, climate/geography/economy for countries, distance pairs. All duplicated per locale (x3).

## Notable URL risks

- Three overlapping city-time URL patterns for same intent (`/time/city/[slug]`, `/current-time-in/[slug]`, `/what-time-is-it-in/[slug]`).
- Very large URL inventory (can exceed practical crawl budget/value thresholds).
- No country-locale variants yet; adding requested 12 locales multiplicatively would 4x URL count unless scoped.
