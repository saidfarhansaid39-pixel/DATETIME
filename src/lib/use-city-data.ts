"use client";

import { useState, useEffect } from "react";
import type { City } from "./types";
import { cities as curatedCities, getCountrySlug, getTimezoneSlug } from "./data";

const JSON_URL = "/data/cities50k.json";

let _jsonCache: City[] | null = null;
let _loadPromise: Promise<City[]> | null = null;

function countryNameFromCode(code: string): string {
  const map: Record<string, string> = {
    US: "United States", GB: "United Kingdom", FR: "France", DE: "Germany",
    JP: "Japan", CN: "China", IN: "India", BR: "Brazil", CA: "Canada",
    AU: "Australia", RU: "Russia", KR: "South Korea", IT: "Italy", ES: "Spain",
    MX: "Mexico", ID: "Indonesia", NL: "Netherlands", SA: "Saudi Arabia",
    AE: "United Arab Emirates", SG: "Singapore", HK: "Hong Kong", TW: "Taiwan",
    TR: "Turkey", ZA: "South Africa", NG: "Nigeria", EG: "Egypt",
    AR: "Argentina", CH: "Switzerland", SE: "Sweden", NO: "Norway",
    DK: "Denmark", FI: "Finland", PL: "Poland", BE: "Belgium", AT: "Austria",
    PT: "Portugal", GR: "Greece", IE: "Ireland", NZ: "New Zealand",
    MY: "Malaysia", PH: "Philippines", TH: "Thailand", VN: "Vietnam",
    PK: "Pakistan", BD: "Bangladesh", IR: "Iran", IQ: "Iraq",
    IL: "Israel", JO: "Jordan", KW: "Kuwait", QA: "Qatar", OM: "Oman",
    BH: "Bahrain", LB: "Lebanon", YE: "Yemen", SY: "Syria",
    KZ: "Kazakhstan", UZ: "Uzbekistan", MN: "Mongolia",
    AM: "Armenia", GE: "Georgia", AZ: "Azerbaijan",
    KE: "Kenya", ET: "Ethiopia", TZ: "Tanzania", UG: "Uganda",
    GH: "Ghana", CI: "Ivory Coast", CM: "Cameroon", AO: "Angola",
    MZ: "Mozambique", ZM: "Zambia", ZW: "Zimbabwe", MG: "Madagascar",
    MA: "Morocco", DZ: "Algeria", TN: "Tunisia", LY: "Libya",
    SD: "Sudan", SO: "Somalia", SN: "Senegal", ML: "Mali",
    CO: "Colombia", PE: "Peru", CL: "Chile", VE: "Venezuela",
    EC: "Ecuador", UY: "Uruguay", BO: "Bolivia", PY: "Paraguay",
    CU: "Cuba", DO: "Dominican Republic", HT: "Haiti", JM: "Jamaica",
    PR: "Puerto Rico", CR: "Costa Rica", GT: "Guatemala",
    HN: "Honduras", SV: "El Salvador", NI: "Nicaragua", PA: "Panama",
    BZ: "Belize", IS: "Iceland", LU: "Luxembourg", CY: "Cyprus",
    MT: "Malta", EE: "Estonia", LV: "Latvia", LT: "Lithuania",
    AL: "Albania", BA: "Bosnia", HR: "Croatia", RS: "Serbia",
    BG: "Bulgaria", RO: "Romania", HU: "Hungary", CZ: "Czech Republic",
    SK: "Slovakia", SI: "Slovenia", UA: "Ukraine", BY: "Belarus",
    MM: "Myanmar", KH: "Cambodia", LA: "Laos", NP: "Nepal",
    LK: "Sri Lanka", MV: "Maldives", AF: "Afghanistan",
    PG: "Papua New Guinea", FJ: "Fiji", SB: "Solomon Islands",
  };
  return map[code] || code;
}

interface RawCity {
  name: string;
  slug: string;
  countryCode?: string;
  country?: string;
  region?: string;
  timezone?: string;
  lat: number;
  lng: number;
  population: number;
  elevation?: number;
}

async function loadFullCities(): Promise<City[]> {
  if (_jsonCache) return _jsonCache;
  if (_loadPromise) return _loadPromise;

  _loadPromise = (async () => {
    try {
      const res = await fetch(JSON_URL);
      const raw: RawCity[] = await res.json();
      _jsonCache = raw.map((c) => ({
        name: c.name,
        slug: c.slug,
        countryCode: c.countryCode || "XX",
        countryName: countryNameFromCode(c.countryCode || c.country || "XX") || c.countryCode || "XX",
        region: c.region || "",
        timezone: c.timezone || "UTC",
        lat: c.lat || 0,
        lng: c.lng || 0,
        population: c.population || 0,
        elevation: c.elevation ?? 0,
      }));
      return _jsonCache ?? [];
    } catch {
      return [];
    }
  })();

  return _loadPromise;
}

export function useCity(slug: string): { city: City | null; loading: boolean } {
  const [city, setCity] = useState<City | null>(() => {
    return curatedCities.find((c) => c.slug === slug) || null;
  });
  const [loading, setLoading] = useState(!city);

    useEffect(() => {
      const curated = curatedCities.find((c) => c.slug === slug);
      if (curated) {
        setTimeout(() => {
          setCity(curated);
          setLoading(false);
        }, 0);
        return;
      }
      setTimeout(() => setLoading(true), 0);
      loadFullCities().then((all) => {
        const found = all.find((c) => c.slug === slug);
        setTimeout(() => {
          setCity(found || null);
          setLoading(false);
        }, 0);
      });
    }, [slug]);

  return { city, loading };
}

export function useCitiesByCountry(code: string): City[] {
  const [result, setResult] = useState<City[]>(() => {
    return curatedCities.filter((c) => c.countryCode === code);
  });

  useEffect(() => {
    const curated = curatedCities.filter((c) => c.countryCode === code);
    loadFullCities().then((all) => {
      const full = all.filter((c) => c.countryCode === code);
      // Deduplicate by slug, prefer curated
      const seen = new Set(curated.map((c) => c.slug));
      const merged = [...curated, ...full.filter((c) => !seen.has(c.slug))];
      setResult(merged);
    });
  }, [code]);

  return result;
}

export function useCityCount(): number {
  const [count, setCount] = useState(curatedCities.length);
  useEffect(() => {
    loadFullCities().then((all) => setCount(all.length));
  }, []);
  return count;
}

export { curatedCities, loadFullCities, getCountrySlug, getTimezoneSlug };
