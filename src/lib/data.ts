import { countries as allCountries } from "@/data/countries";
import { cities as allCities } from "@/data/cities";
import { timezones as allTimezones } from "@/data/timezones";
import { languages as allLanguages } from "@/data/languages";
import { holidays as allHolidays } from "@/data/holidays";
import { setHolidayDefinitions, getHolidayDefinitionBySlug } from "@/lib/holiday-engine";
import type { HolidayDefinition } from "@/lib/holiday-engine";
import type { Country, City, Timezone, Language } from "./types";
import type { HolidayData } from "@/data/holidays";

export const countries: Country[] = allCountries;
export const cities: City[] = allCities;
export const timezones: Timezone[] = allTimezones;
export const languages: Language[] = allLanguages;
export const holidays: HolidayData[] = allHolidays;

// Initialize holiday engine with definitions from holidays.ts
const engineDefs: HolidayDefinition[] = [];
for (const h of allHolidays) {
  for (const cc of h.countries) {
    const nameSlug = h.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const slug = `${nameSlug}-${cc.toLowerCase()}`;
    const parts = (h.date || "").split("-");
    let recurrenceRule: string | undefined;
    const easterHolidays: Record<string, string> = {
      "Easter Sunday": "easter",
      "Easter Monday": "easter:+1",
      "Ascension Day": "easter:+39",
      "Whit Monday": "easter:+50",
    };
    if (easterHolidays[h.name]) {
      recurrenceRule = easterHolidays[h.name];
    }
    engineDefs.push({
      slug,
      name: h.name,
      localName: h.localName,
      description: h.description,
      countryCode: cc,
      type: h.type,
      dateFixed: recurrenceRule ? undefined : parts.length >= 3 ? `${parts[1]}-${parts[2]}` : undefined,
      recurrenceRule,
      source: "manual",
    });
  }
}
setHolidayDefinitions(engineDefs);

export function getCountryByCode(code: string) {
  return countries.find((c) => c.code === code);
}

export function getCountryBySlug(slug: string) {
  return countries.find((c) => c.name.toLowerCase().replace(/\s+/g, "-") === slug);
}

export function getCityBySlug(slug: string) {
  return cities.find((c) => c.slug === slug);
}

export function getTimezoneById(id: string) {
  return timezones.find((t) => t.id === id);
}

export function getTimezoneByName(name: string) {
  return timezones.find((t) => t.name === name);
}

export { getHolidayDefinitionBySlug } from "@/lib/holiday-engine";

export function getLanguageByCode(code: string) {
  return languages.find((l) => l.code === code);
}

export function getCitiesByCountry(code: string) {
  return cities.filter((c) => c.countryCode === code);
}

export function getCitiesByTimezone(tzName: string) {
  return cities.filter((c) => c.timezone === tzName);
}

export function getHolidaysByCountry(code: string): HolidayData[] {
  return holidays.filter((h) => h.countries.includes(code));
}

export function getHolidaysByDate(date: string): HolidayData[] {
  return holidays.filter((h) => h.date === date);
}

export function getCountrySlug(country: { name: string }): string {
  return country.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export function getTimezoneSlug(tz: { name: string }): string {
  return tz.name.toLowerCase().replace(/\//g, "-").replace(/_/g, "-");
}
