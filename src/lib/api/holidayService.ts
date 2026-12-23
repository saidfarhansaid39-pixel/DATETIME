import { prisma } from "@/lib/prisma";

const NAGER_API = "https://date.nager.at/api/v3";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface NagerHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  counties: string[] | null;
  launchYear: number | null;
  types: string[];
}

function toSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function getHolidaysForCountry(countryCode: string, year: number): Promise<NagerHoliday[]> {
  if (!/^\d{4}$/.test(String(year)) || year < 1900 || year > 2200) return [];

  try {
    const cached = await prisma.holiday.findMany({
      where: { countryCode, recurrenceRule: `nager:${year}` },
    });

    if (cached.length > 0) {
      const ageMs = Date.now() - (cached[0]?.updatedAt?.getTime() ?? 0);
      if (ageMs < CACHE_TTL_MS) {
        return cached.map((h) => ({
          date: h.dateFixed || "",
          localName: h.localName || h.name,
          name: h.name,
          countryCode: h.countryCode,
          fixed: true,
          global: true,
          counties: null,
          launchYear: null,
          types: [h.type],
        }));
      }
    }
  } catch {
    // Database unavailable — fall through to live upstream data.
  }

  try {
    const url = `${NAGER_API}/PublicHolidays/${year}/${countryCode}`;
    const res = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) return [];

    const data: NagerHoliday[] = await res.json();
    if (!Array.isArray(data)) return [];

    try {
      const now = new Date();
      for (const h of data) {
        await prisma.holiday.upsert({
          where: { slug: `${toSlug(h.name)}-${countryCode.toLowerCase()}-${year}` },
          update: {
            name: h.name,
            localName: h.localName,
            countryCode,
            type: h.types[0] || "Public",
            dateFixed: h.date,
            recurrenceRule: `nager:${year}`,
            source: "nager",
            updatedAt: now,
          },
          create: {
            slug: `${toSlug(h.name)}-${countryCode.toLowerCase()}-${year}`,
            name: h.name,
            localName: h.localName,
            countryCode,
            type: h.types[0] || "Public",
            dateFixed: h.date,
            recurrenceRule: `nager:${year}`,
            source: "nager",
          },
        });
      }
    } catch {
      // Cache write is best-effort; upstream data is still usable.
    }

    return data;
  } catch {
    return [];
  }
}

const DEFAULT_HOLIDAY_COUNTRIES = [
  "US", "GB", "CA", "AU", "FR", "DE", "ES", "IT", "NL", "SE",
  "NO", "DK", "IE", "PT", "BR", "MX", "JP", "KR", "IN", "SG",
  "AE", "SA", "ZA", "NZ", "PL", "TR", "ID", "MY", "PH", "TH",
];

export async function fetchPublicHolidays(countryCode: string, year: number): Promise<NagerHoliday[]> {
  try {
    const url = `${NAGER_API}/PublicHolidays/${year}/${countryCode.toUpperCase()}`;
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data: NagerHoliday[] = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export type HolidayListItem = {
  date: string;
  name: string;
  localName: string;
  countryCode: string;
  type: string;
};

export async function getTodayHolidaysWorldwide(date = new Date(), countryCodes = DEFAULT_HOLIDAY_COUNTRIES): Promise<HolidayListItem[]> {
  const year = date.getUTCFullYear();
  const today = `${year}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
  const results = await Promise.allSettled(countryCodes.map((cc) => fetchPublicHolidays(cc, year)));
  const items: HolidayListItem[] = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    for (const h of r.value) {
      if (h.date !== today) continue;
      items.push({
        date: h.date,
        name: h.name,
        localName: h.localName || h.name,
        countryCode: h.countryCode || "",
        type: h.types?.[0] || "Public",
      });
    }
  }
  return dedupeHolidays(items);
}

export async function getUpcomingHolidaysWorldwide(start = new Date(), days = 60, countryCodes = DEFAULT_HOLIDAY_COUNTRIES): Promise<HolidayListItem[]> {
  const startDate = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + days);
  const years = Array.from(new Set([startDate.getUTCFullYear(), endDate.getUTCFullYear()]));
  const pairs = countryCodes.flatMap((cc) => years.map((y) => ({ cc, y })));
  const results = await Promise.allSettled(pairs.map(({ cc, y }) => fetchPublicHolidays(cc, y)));
  const items: HolidayListItem[] = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    for (const h of r.value) {
      const d = new Date(`${h.date}T00:00:00Z`);
      if (d < startDate || d > endDate) continue;
      items.push({
        date: h.date,
        name: h.name,
        localName: h.localName || h.name,
        countryCode: h.countryCode || "",
        type: h.types?.[0] || "Public",
      });
    }
  }
  items.sort((a, b) => a.date.localeCompare(b.date) || a.countryCode.localeCompare(b.countryCode) || a.name.localeCompare(b.name));
  return dedupeHolidays(items);
}

function dedupeHolidays(items: HolidayListItem[]): HolidayListItem[] {
  const seen = new Set<string>();
  const out: HolidayListItem[] = [];
  for (const item of items) {
    const key = `${item.date}|${item.countryCode}|${item.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
