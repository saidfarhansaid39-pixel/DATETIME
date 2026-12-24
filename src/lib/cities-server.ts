import fs from "fs";
import path from "path";
import type { City } from "./types";
import { countries } from "@/data/countries";
import { cities as curatedCities } from "@/data/cities";

interface RawCity {
  name: string;
  slug: string;
  countryCode: string;
  region?: string;
  timezone: string;
  lat: number;
  lng: number;
  population: number;
  elevation?: number;
}

const JSON_PATH = path.resolve(process.cwd(), "public/data/cities50k.json");

let _cached: City[] | null = null;

function loadAll(): City[] {
  if (_cached) return _cached;

  const countryMap = new Map(countries.map((c) => [c.code, c.name]));

  // 1. Load 50k cities
  let raw: RawCity[];
  try {
    raw = JSON.parse(fs.readFileSync(JSON_PATH, "utf8")) as RawCity[];
  } catch {
    raw = [];
  }
  const cityMap = new Map<string, City>();

  for (const c of raw) {
    cityMap.set(c.slug, {
      name: c.name,
      slug: c.slug,
      countryCode: c.countryCode,
      countryName: countryMap.get(c.countryCode) || c.countryCode,
      region: c.region || "",
      timezone: c.timezone,
      lat: c.lat,
      lng: c.lng,
      population: c.population,
      elevation: c.elevation ?? 0,
    });
  }

  // 2. Merge curated cities (overwriting if exists to prioritize curated data)
  for (const c of curatedCities) {
    cityMap.set(c.slug, c);
  }

  _cached = Array.from(cityMap.values());
  return _cached;
}

export function getAllCities(): City[] {
  return loadAll();
}

export function getCityBySlug(slug: string): City | undefined {
  const all = loadAll();
  let city = all.find((c) => c.slug === slug);
  if (city) return city;
  const noCc = slug.replace(/-[a-z]{2}$/, "");
  if (noCc !== slug) {
    city = all.find((c) => c.slug === noCc);
    if (city) return city;
  }
  city = all.find((c) => c.slug.startsWith(noCc + "-"));
  return city;
}

export function getCitiesByCountryCode(code: string): City[] {
  return loadAll().filter((c) => c.countryCode === code);
}

export async function getStaticCitySlugs(): Promise<string[]> {
  return loadAll().map((c) => c.slug);
}

export function getCityCount(): number {
  return loadAll().length;
}
