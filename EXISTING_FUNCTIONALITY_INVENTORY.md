# Existing Functionality Inventory

Date: 2026-12-18 (read-only audit)

## Core platform

- Next.js App Router site with locale-prefixed routes (`en`, `fr`, `ar`), RTL support for Arabic.
- Global layout: navbar, footer, theme provider behavior, Next-intl provider, JSON-LD, manifest/SW registration.
- Home page with search and links into major tool hubs.

## Time features

- World clock (`/time/world-clock`) - interactive client clock list (working-tree: localized controls, add/remove/sort/persist).
- Timezone converter, meeting planner, time difference, personal world clock, event announcer, DST changes, UTC page.
- City time pages: `/time/city/[slug]` (programmatic), city index.
- Alternate city-time query pages: `/current-time-in/[slug]`, `/what-time-is-it-in/[slug]`.
- Timezone index/detail/map/abbreviations: `/timezones`, `/timezones/[slug]`, `/timezones/map` (interactive in working tree), `/timezones/abbreviations`.

## Date & calendar features

- Date calculators/tools: duration, age, business days, date calculator, weekday, week number, time duration, time calculator, doomsday, date pattern, age-in-seconds.
- Calendar hub and utilities: monthly, printable, on-this-day, fun holidays, months, days, events, yearly calendar, yearly country calendar.
- On This Day: `/calendar/on-this-day` uses public historical-events source via `/api/history/on-this-day` (working-tree: server-rendered initial events + localized UI).
- Personal events: `/calendar/events` stores user events in localStorage (working tree).

## Astronomy features

- Sunrise/sunset, moon phase, moon distance, eclipse, seasons, day-night map, night sky, meteor showers, planets, moonlight map.
- Programmatic sun/moon yearly pages: `/sun/[city]/[year]`, `/moon/[city]/[year]`.
- Moon distance calculator: approximate distance/phase/perigee/apogee/chart (working tree).
- Day/night interactive map: SVG marker map with terminator approximation (working tree).

## Weather features

- Weather hub/forecast pages.
- City weather pages `/weather/[city]` with Open-Meteo data; working tree adds server-rendered initial data, 16-day outlook, and lazy chart loading.
- Batched weather API: `/api/weather/cities`.

## Holidays features

- Holidays hub, today, upcoming.
- Country holidays: `/holidays/[country]` and `/holidays/[country]/[year]`.
- Holiday detail pages: `/holiday/[slug]`.
- API: `/api/holidays`, `/api/holidays/ical`.
- Data/services include Nager-backed holiday service and holiday engine.

## Converters/calculators

- Converters: unit, currency, temperature, roman numerals.
- Currency converter: `/converters/currency` uses `/api/exchange/rates` (open.er-api + frankfurter fallback + key fallback in service; working-tree server-renders initial rates).
- Calculators: finance, health, math, education.

## Timers/widgets

- Timers: stopwatch, timer, countdown, themed, New Year countdown.
- New Year page shows local countdown and first-celebrating zones (working tree).
- Widgets: `/widgets`, `/widgets/embed` (working tree) and widget APIs for clock/countdown/weather.

## Geography/reference/comparison

- Countries/cities/regions/languages/keyboards indexes and detail pages.
- Climate/geography/economy country pages.
- Compare cities/countries and distance pages.

## Search and discovery

- Search UI/components and search APIs (`/api/search`, track/click/recent/popular).
- SearchEntry/SearchSession models exist in Prisma schema.

## SEO/platform infrastructure

- `getAlternates()` canonical+hreflang helper.
- Sitemap index/chunks and robots.
- JSON-LD components (breadcrumbs, FAQ, tool content).
- MatrixNavigation internal-link mesh (DB-backed with curated fallback in working tree).

## APIs (17 handlers)

- `/api/exchange/rates`
- `/api/holidays`, `/api/holidays/ical`
- `/api/timezone/info`
- `/api/weather/cities`
- `/api/history/on-this-day`
- `/api/search`, `/api/search/track`, `/api/search/click`, `/api/search/recent`, `/api/search/popular`
- `/api/cities/[slug]`, `/api/cities/slugs`
- `/api/widgets/clock`, `/api/widgets/clock/[city]`, `/api/widgets/countdown`, `/api/widgets/weather/[city]`

## Tests

- Vitest unit/integration-style tests (6 files): search API, holidays data, astronomy, seo-content, timezone, weather.

## Known functional constraints

- Neon DB previously unreachable (`P1001`) from this environment; DB-backed features may degrade.
- No e2e/browser CI test suite observed.
- Some page bodies remain English-only (i18n incomplete beyond nav/selected tools).
