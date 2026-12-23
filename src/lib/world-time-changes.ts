import { cities, countries, timezones } from "@/lib/data";
import { getTimeZoneOffsetMinutes } from "@/lib/time-utils";
import { getTimeZoneTransitions, type WorldTimeChange } from "@/lib/dst-transitions";

const cache = new Map<number, WorldTimeChange[]>();

function observesOffsetChanges(timeZone: string): boolean {
  const jan = getTimeZoneOffsetMinutes(new Date(Date.UTC(2026, 0, 15, 12)), timeZone);
  const jul = getTimeZoneOffsetMinutes(new Date(Date.UTC(2026, 6, 15, 12)), timeZone);
  return jan !== jul;
}

const countriesByTimezone = new Map<string, typeof countries>();
for (const country of countries) {
  for (const tz of country.timezones) {
    const list = countriesByTimezone.get(tz) ?? [];
    list.push(country);
    countriesByTimezone.set(tz, list);
  }
}

const topCityByTimezone = new Map<string, (typeof cities)[number]>();
for (const city of cities) {
  const existing = topCityByTimezone.get(city.timezone);
  if (!existing || city.population > existing.population) {
    topCityByTimezone.set(city.timezone, city);
  }
}

/**
 * All IANA timezone offset transitions for a calendar year, enriched with
 * country, region and representative city data from the site dataset.
 */
export function getWorldTimeChanges(year: number): WorldTimeChange[] {
  const cached = cache.get(year);
  if (cached) return cached;

  const all: WorldTimeChange[] = [];
  for (const tz of timezones) {
    if (!tz.hasDST && !observesOffsetChanges(tz.name)) continue;
    const transitions = getTimeZoneTransitions(tz.name, year);
    if (transitions.length === 0) continue;
    const primaryCountry = countriesByTimezone.get(tz.name)?.[0];
    const topCity = topCityByTimezone.get(tz.name);
    for (const transition of transitions) {
      all.push({
        ...transition,
        timezoneId: tz.id,
        timezoneName: tz.name,
        countryCode: primaryCountry?.code,
        countryName: primaryCountry?.name,
        region: primaryCountry?.region,
        representativeCity: topCity?.name,
        representativeCitySlug: topCity?.slug,
      });
    }
  }
  all.sort((a, b) => a.utcMs - b.utcMs || a.timeZone.localeCompare(b.timeZone));
  cache.set(year, all);
  return all;
}
