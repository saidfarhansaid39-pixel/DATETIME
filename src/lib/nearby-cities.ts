import fs from "fs";
import path from "path";
import type { City } from "./types";
import { countries } from "@/data/countries";

export interface NearbyCityResult {
  slug: string;
  name: string;
  countryCode: string;
  distance: number;
}

const JSON_PATH = path.resolve(process.cwd(), "public/data/cities50k.json");

let allCities: City[] | null = null;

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

function getCities(): City[] {
  if (allCities) return allCities;
  let raw: RawCity[];
  try {
    raw = JSON.parse(fs.readFileSync(JSON_PATH, "utf8")) as RawCity[];
  } catch {
    raw = [];
  }
  const countryMap = new Map(countries.map((c) => [c.code, c.name]));
  allCities = raw.map((c) => {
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
  return allCities;
}

type GridKey = string;

const grid = new Map<GridKey, City[]>();

function buildGrid(): void {
  const cities = getCities();
  grid.clear();
  for (const city of cities) {
    const key = `${Math.floor(city.lat)}|${Math.floor(city.lng)}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key)!.push(city);
  }
}

try { buildGrid(); } catch { /* grid stays empty on failure */ }

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getGridNeighbors(lat: number, lng: number): City[] {
  const baseLat = Math.floor(lat);
  const baseLng = Math.floor(lng);
  const results: City[] = [];
  for (let dlat = -1; dlat <= 1; dlat++) {
    for (let dlng = -1; dlng <= 1; dlng++) {
      const key = `${baseLat + dlat}|${baseLng + dlng}`;
      const bucket = grid.get(key);
      if (bucket) results.push(...bucket);
    }
  }
  return results;
}

const cityCache = new Map<string, City>();

function getCityBySlug(slug: string): City | undefined {
  if (cityCache.size === 0) {
    for (const city of getCities()) {
      cityCache.set(city.slug, city);
    }
  }
  return cityCache.get(slug);
}

export function getNearbyCities(slug: string, limit = 10): NearbyCityResult[] {
  const city = getCityBySlug(slug);
  if (!city) return [];

  const candidates = getGridNeighbors(city.lat, city.lng);
  const results: NearbyCityResult[] = [];

  for (const candidate of candidates) {
    if (candidate.slug === slug) continue;
    const distance = haversine(city.lat, city.lng, candidate.lat, candidate.lng);
    if (distance < 200) {
      results.push({
        slug: candidate.slug,
        name: candidate.name,
        countryCode: candidate.countryCode,
        distance: Math.round(distance * 10) / 10,
      });
    }
  }

  results.sort((a, b) => a.distance - b.distance);
  return results.slice(0, limit);
}

export function getCityNeighborhood(slug: string): { sameCountry: NearbyCityResult[]; nearby: NearbyCityResult[] } {
  const city = getCityBySlug(slug);
  if (!city) return { sameCountry: [], nearby: [] };

  const candidates = getGridNeighbors(city.lat, city.lng);
  const sameCountry: NearbyCityResult[] = [];
  const nearby: NearbyCityResult[] = [];

  for (const candidate of candidates) {
    if (candidate.slug === slug) continue;
    const distance = haversine(city.lat, city.lng, candidate.lat, candidate.lng);
    if (distance < 200) {
      const result: NearbyCityResult = {
        slug: candidate.slug,
        name: candidate.name,
        countryCode: candidate.countryCode,
        distance: Math.round(distance * 10) / 10,
      };
      nearby.push(result);
      if (candidate.countryCode === city.countryCode) {
        sameCountry.push(result);
      }
    }
  }

  sameCountry.sort((a, b) => {
    const aCity = getCityBySlug(a.slug);
    const bCity = getCityBySlug(b.slug);
    return (bCity?.population || 0) - (aCity?.population || 0);
  });
  nearby.sort((a, b) => a.distance - b.distance);

  return {
    sameCountry: sameCountry.slice(0, 5),
    nearby: nearby.slice(0, 10),
  };
}
