import type { City } from "./types";
import { countries } from "@/data/countries";

const JSON_URL = "/data/cities50k.json";

let _cache: City[] | null = null;
let _loadPromise: Promise<City[]> | null = null;

interface RawCity {
  name: string;
  slug: string;
  countryCode?: string;
  region?: string;
  timezone?: string;
  lat: number;
  lng: number;
  population: number;
  elevation?: number;
}

async function loadCitiesFromFetch(): Promise<City[]> {
  if (_cache) return _cache;
  if (_loadPromise) return _loadPromise;

  _loadPromise = (async () => {
    try {
      const res = await fetch(JSON_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw: RawCity[] = await res.json();

      const countryMap = new Map(countries.map((c) => [c.code, c.name]));
      const cities: City[] = raw.map((c) => {
        const code = c.countryCode || "XX";
        return {
          name: c.name,
          slug: c.slug,
          countryCode: code,
          countryName: countryMap.get(code) || code,
          region: c.region || "",
          timezone: c.timezone || "UTC",
          lat: c.lat || 0,
          lng: c.lng || 0,
          population: c.population || 0,
          elevation: c.elevation ?? 0,
        };
      });

      _cache = cities;
      return cities;
    } catch (e) {
      console.error("Failed to load cities50k.json:", e);
      return [];
    }
  })();

  return _loadPromise;
}

export async function getAllCities(): Promise<City[]> {
  return loadCitiesFromFetch();
}

export async function getCityBySlug(slug: string): Promise<City | undefined> {
  const cities = await loadCitiesFromFetch();
  return cities.find((c) => c.slug === slug);
}

export async function getCitiesByCountryCode(code: string): Promise<City[]> {
  const cities = await loadCitiesFromFetch();
  return cities.filter((c) => c.countryCode === code);
}

export async function getCitiesByTimezone(tz: string): Promise<City[]> {
  const cities = await loadCitiesFromFetch();
  return cities.filter((c) => c.timezone === tz);
}

export async function searchCities(query: string, limit = 50): Promise<City[]> {
  const q = query.toLowerCase();
  const cities = await loadCitiesFromFetch();
  return cities
    .filter((c) => c.name.toLowerCase().includes(q) || c.countryName.toLowerCase().includes(q))
    .slice(0, limit);
}

export async function getPaginatedCities(page: number, perPage = 50): Promise<{ cities: City[]; total: number; totalPages: number }> {
  const all = await loadCitiesFromFetch();
  const start = (page - 1) * perPage;
  return {
    cities: all.slice(start, start + perPage),
    total: all.length,
    totalPages: Math.ceil(all.length / perPage),
  };
}

export async function getCityCount(): Promise<number> {
  const all = await loadCitiesFromFetch();
  return all.length;
}

/* Synchronous versions that work with the curated 180-city dataset */
import { cities as curatedCities } from "@/data/cities";

export function getCityBySlugSync(slug: string): City | undefined {
  return curatedCities.find((c) => c.slug === slug);
}

export function getCitiesByCountrySync(code: string): City[] {
  return curatedCities.filter((c) => c.countryCode === code);
}

export function getCitiesByTimezoneSync(tz: string): City[] {
  return curatedCities.filter((c) => c.timezone === tz);
}
