import type { MetadataRoute } from "next";
import { countries, cities, languages, timezones, getCountrySlug, getTimezoneSlug } from "@/lib/data";
import { getStaticCitySlugs } from "@/lib/cities-server";
import { getAllHolidaySlugs } from "@/lib/holiday-engine";
import { locales } from "@/i18n/locale-registry";
import { isIndexableLocalePath } from "@/i18n/pilot-policy";
import { prisma } from "@/lib/prisma";

const BASE_URL = "https://datetimefrom.com";
const CHUNK_SIZE = 45000;

function localeUrl(locale: string, path: string): string {
  return `${BASE_URL}/${locale}${path}`;
}

function shouldIncludeInSitemap(locale: string, path: string): boolean {
  // Alias pages with a canonical to another URL must not appear in the sitemap.
  if (path === "/time/personal-world-clock") return false;
  return isIndexableLocalePath(locale, path);
}

async function buildEntries(): Promise<MetadataRoute.Sitemap> {
  // Keyboard pages require a DB Layout row for their key map; omit them when unavailable.
  let keyboardLanguages = new Set<string>();
  try {
    const rows = await prisma.layout.findMany({
      where: { languageCode: { in: languages.map((l) => l.code) } },
      select: { languageCode: true },
    });
    keyboardLanguages = new Set(rows.map((r) => r.languageCode));
  } catch {
    // Database unavailable or schema not migrated — no keyboard URLs in sitemap.
  }

  const staticPaths = [
    { path: "", priority: 1.0 },
    { path: "/time", priority: 0.9 },
    { path: "/time/world-clock", priority: 0.8 },
    { path: "/time/timezone-converter", priority: 0.7 },
    { path: "/time/meeting-planner", priority: 0.6 },
    { path: "/time/time-difference", priority: 0.7 },
    { path: "/time/personal-world-clock", priority: 0.7 },
    { path: "/time/event-announcer", priority: 0.6 },
    { path: "/time/dst-changes", priority: 0.6 },
    { path: "/time/changes", priority: 0.7 },
    { path: "/time/utc", priority: 0.7 },
    { path: "/date", priority: 0.9 },
    { path: "/date/duration-calculator", priority: 0.7 },
    { path: "/date/age-calculator", priority: 0.7 },
    { path: "/date/business-days", priority: 0.6 },
    { path: "/date/date-calculator", priority: 0.7 },
    { path: "/date/weekday-calculator", priority: 0.6 },
    { path: "/date/week-number", priority: 0.6 },
    { path: "/date/time-duration", priority: 0.6 },
    { path: "/date/time-calculator", priority: 0.6 },
    { path: "/date/doomsday", priority: 0.5 },
    { path: "/date/date-pattern", priority: 0.5 },
    { path: "/date/age-seconds", priority: 0.5 },
    { path: "/calendar", priority: 0.8 },
    { path: "/calendar/events", priority: 0.6 },
    { path: "/calendar/monthly", priority: 0.7 },
    { path: "/calendar/printable", priority: 0.6 },
    { path: "/calendar/on-this-day", priority: 0.6 },
    { path: "/calendar/fun-holidays", priority: 0.5 },
    { path: "/calendar/months", priority: 0.5 },
    { path: "/calendar/days", priority: 0.5 },
    { path: "/calculators", priority: 0.9 },
    { path: "/calculators/finance", priority: 0.7 },
    { path: "/calculators/health", priority: 0.7 },
    { path: "/calculators/math", priority: 0.6 },
    { path: "/calculators/education", priority: 0.6 },
    { path: "/converters", priority: 0.9 },
    { path: "/converters/unit", priority: 0.7 },
    { path: "/converters/currency", priority: 0.8 },
    { path: "/converters/temperature", priority: 0.6 },
    { path: "/converters/roman-numerals", priority: 0.6 },
    { path: "/timers", priority: 0.7 },
    { path: "/timers/stopwatch", priority: 0.7 },
    { path: "/timers/timer", priority: 0.7 },
    { path: "/timers/countdown", priority: 0.7 },
    { path: "/timers/themed", priority: 0.6 },
    { path: "/timers/new-year", priority: 0.7 },
    { path: "/widgets", priority: 0.6 },
    { path: "/widgets/embed", priority: 0.6 },
    { path: "/api-docs", priority: 0.7 },
    { path: "/countries", priority: 0.8 },
    { path: "/cities", priority: 0.8 },
    { path: "/timezones", priority: 0.8 },
    { path: "/timezones/map", priority: 0.6 },
    { path: "/timezones/abbreviations", priority: 0.6 },
    { path: "/holidays", priority: 0.8 },
    { path: "/holidays/today", priority: 0.7 },
    { path: "/holidays/upcoming", priority: 0.7 },
    { path: "/astronomy", priority: 0.8 },
    { path: "/astronomy/moon-phase", priority: 0.7 },
    { path: "/astronomy/moon-distance", priority: 0.7 },
    { path: "/astronomy/sunrise-sunset", priority: 0.6 },
    { path: "/astronomy/sun-calculator", priority: 0.7 },
    { path: "/astronomy/moon-calculator", priority: 0.7 },
    { path: "/astronomy/eclipse", priority: 0.5 },
    { path: "/astronomy/seasons", priority: 0.6 },
    { path: "/astronomy/day-night-map", priority: 0.5 },
    { path: "/astronomy/night-sky", priority: 0.5 },
    { path: "/astronomy/meteor-showers", priority: 0.5 },
    { path: "/astronomy/planets", priority: 0.5 },
    { path: "/astronomy/moonlight-map", priority: 0.5 },
    { path: "/weather", priority: 0.7 },
    { path: "/weather/forecast", priority: 0.6 },
    { path: "/languages", priority: 0.8 },
    { path: "/keyboards", priority: 0.6 },
    { path: "/compare", priority: 0.7 },
    { path: "/regions", priority: 0.7 },
    { path: "/guides/dst", priority: 0.6 },
    { path: "/guides/leap-year", priority: 0.6 },
    { path: "/guides/timezone-anomalies", priority: 0.6 },
    { path: "/guides/timezones", priority: 0.6 },
    { path: "/guides/utc-vs-gmt", priority: 0.6 },
  ];

  const allCitySlugs = await getStaticCitySlugs();
  const topCities = allCitySlugs.slice(0, 13000);

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const sp of staticPaths) {
      if (!shouldIncludeInSitemap(locale, sp.path)) continue;
      entries.push({
        url: localeUrl(locale, sp.path),
        changeFrequency: sp.priority === 1.0 ? "daily" as const : "weekly" as const,
        priority: sp.priority,
      });
    }

    for (const slug of topCities) {
      const p = `/time/city/${slug}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "hourly" as const,
        priority: 0.7,
      });
    }

    const topWeatherCities = [...cities].sort((a, b) => b.population - a.population).slice(0, 100);
    for (const city of topWeatherCities) {
      const p = `/weather/${city.slug}/history`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "daily" as const,
        priority: 0.5,
      });
    }

    for (const country of countries) {
      const p = `/countries/${getCountrySlug(country)}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      });
    }

    for (const country of countries) {
      const p = `/holidays/${country.code.toLowerCase()}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      });
    }

    for (const tz of timezones) {
      const p = `/timezones/${getTimezoneSlug(tz)}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      });
    }

    for (const lang of languages) {
      const p = `/languages/${lang.code}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      });

      const kp = `/keyboards/${lang.code}`;
      if (keyboardLanguages.has(lang.code) && shouldIncludeInSitemap(locale, kp)) entries.push({
        url: localeUrl(locale, kp),
        changeFrequency: "monthly" as const,
        priority: 0.4,
      });
    }

    for (const year of [2025, 2026, 2027, 2028]) {
      const p = `/calendar/${year}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "yearly" as const,
        priority: 0.5,
      });
    }

    for (const country of countries) {
      for (const year of [2026, 2027, 2028, 2029, 2030]) {
        const p = `/holidays/${country.code.toLowerCase()}/${year}`;
        if (!shouldIncludeInSitemap(locale, p)) continue;
        entries.push({
          url: localeUrl(locale, p),
            changeFrequency: "yearly" as const,
          priority: 0.5,
        });
      }
    }
  }

  const cityPairs: { a: string; b: string }[] = [];
  const topPopulationCities = [...cities].sort((a, b) => b.population - a.population).slice(0, 10);
  for (let i = 0; i < topPopulationCities.length; i++) {
    for (let j = i + 1; j < topPopulationCities.length; j++) {
      cityPairs.push({ a: topPopulationCities[i].slug, b: topPopulationCities[j].slug });
    }
  }

  const countryPairs: string[][] = [];
  const comparisonCountries = ["us", "gb", "ca", "au", "de", "fr", "jp", "cn", "in", "br"];
  for (let i = 0; i < comparisonCountries.length; i++) {
    for (let j = i + 1; j < comparisonCountries.length; j++) {
      const slugA = countries.find(c => c.code === comparisonCountries[i].toUpperCase())?.name.toLowerCase().replace(/\s+/g, "-");
      const slugB = countries.find(c => c.code === comparisonCountries[j].toUpperCase())?.name.toLowerCase().replace(/\s+/g, "-");
      if (slugA && slugB) countryPairs.push([slugA, slugB]);
    }
  }

  for (const locale of locales) {
    for (const pair of cityPairs) {
      const p = `/compare/cities/${pair.a}-vs-${pair.b}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.4,
      });
    }
    for (const [a, b] of countryPairs) {
      const p = `/compare/countries/${a}-vs-${b}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.4,
      });
    }
  }

  const holidaySlugs = getAllHolidaySlugs();
  for (const locale of locales) {
    for (const slug of holidaySlugs) {
      const p = `/holiday/${slug}`;
      if (!shouldIncludeInSitemap(locale, p)) continue;
      entries.push({
        url: localeUrl(locale, p),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      });
    }
  }

  const topSeoCities = topCities.slice(0, 2000);
  const sunMoonCities = topCities.slice(0, 300);
  const sunMoonYears = [2025, 2026, 2027];
  for (const locale of locales) {
    for (const slug of topSeoCities) {
      const wp = `/weather/${slug}`;
      if (shouldIncludeInSitemap(locale, wp)) entries.push({ url: localeUrl(locale, wp), changeFrequency: "hourly" as const, priority: 0.6 });
      const cp = `/current-time-in/${slug}`;
      if (shouldIncludeInSitemap(locale, cp)) entries.push({ url: localeUrl(locale, cp), changeFrequency: "hourly" as const, priority: 0.6 });
      const qp = `/what-time-is-it-in/${slug}`;
      if (shouldIncludeInSitemap(locale, qp)) entries.push({ url: localeUrl(locale, qp), changeFrequency: "hourly" as const, priority: 0.5 });
    }
    for (const slug of sunMoonCities) {
      for (const year of sunMoonYears) {
        const sp = `/sun/${slug}/${year}`;
        if (shouldIncludeInSitemap(locale, sp)) entries.push({ url: localeUrl(locale, sp), changeFrequency: "yearly" as const, priority: 0.4 });
        const mp = `/moon/${slug}/${year}`;
        if (shouldIncludeInSitemap(locale, mp)) entries.push({ url: localeUrl(locale, mp), changeFrequency: "yearly" as const, priority: 0.4 });
      }
    }
    for (const country of countries) {
      const slug = getCountrySlug(country);
      for (const p of [`/climate/${slug}`, `/geography/${slug}`, `/economy/${slug}`]) {
        if (shouldIncludeInSitemap(locale, p)) entries.push({ url: localeUrl(locale, p), changeFrequency: "monthly" as const, priority: 0.4 });
      }
    }
    for (const pair of cityPairs) {
      const p = `/distance/${pair.a}/${pair.b}`;
      if (shouldIncludeInSitemap(locale, p)) entries.push({ url: localeUrl(locale, p), changeFrequency: "monthly" as const, priority: 0.4 });
    }
  }

  return entries;
}

let cachedEntries: Promise<MetadataRoute.Sitemap> | null = null;

function getEntries(): Promise<MetadataRoute.Sitemap> {
  if (process.env.NODE_ENV === 'development') return buildEntries();
  if (!cachedEntries) cachedEntries = buildEntries();
  return cachedEntries;
}

export async function generateSitemaps() {
  const entries = await getEntries();
  const count = Math.max(1, Math.ceil(entries.length / CHUNK_SIZE));
  return Array.from({ length: count }, (_, id) => ({ id: String(id) }));
}

export default async function sitemap(props: {
  id: Promise<string> | string;
}): Promise<MetadataRoute.Sitemap> {
  const rawId = typeof props.id === "string" ? props.id : await props.id;
  const id = Number(rawId) || 0;
  const entries = await getEntries();
  return entries.slice(id * CHUNK_SIZE, (id + 1) * CHUNK_SIZE);
}


