export interface HolidayDefinition {
  slug: string;
  name: string;
  localName?: string;
  description?: string;
  countryCode: string;
  regionCode?: string;
  type: "public" | "bank" | "religious" | "observance" | "school";
  dateFixed?: string;
  recurrenceRule?: string;
  source?: string;
}

export interface HolidayInstance {
  slug: string;
  name: string;
  localName?: string;
  description?: string;
  countryCode: string;
  regionCode?: string;
  type: string;
  date: string;
  year: number;
}

export function computeEaster(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function getNthWeekdayDate(year: number, nth: number, dow: number, month: number): string {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const diff = (dow - firstDay + 7) % 7;
  let day = 1 + diff + (nth - 1) * 7;
  if (nth === 5 || day > new Date(year, month, 0).getDate()) {
    day -= 7;
  }
  return `${year}-${pad(month)}-${pad(day)}`;
}

export const islamicToGregorian: Record<string, string[]> = {
  "10-01": ["2026-04-21", "2027-04-10", "2028-04-01", "2029-03-20", "2030-03-09", "2031-02-26", "2032-02-15", "2033-02-04", "2034-01-24", "2035-01-13"],
  "12-10": ["2026-06-28", "2027-06-17", "2028-06-06", "2029-05-26", "2030-05-15", "2031-05-04", "2032-04-23", "2033-04-12", "2034-04-01", "2035-03-21"],
  "01-01": ["2026-08-07", "2027-07-27", "2028-07-16", "2029-07-06", "2030-06-25", "2031-06-14", "2032-06-03", "2033-05-23", "2034-05-12", "2035-05-01"],
  "03-12": ["2026-09-15", "2027-09-05", "2028-08-24", "2029-08-13", "2030-08-02", "2031-07-22", "2032-07-11", "2033-06-30", "2034-06-19", "2035-06-08"],
};

export const lunarToGregorian: Record<string, string[]> = {
  "01-01": ["2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08"],
};

export function computeHoliday(def: HolidayDefinition, year: number): HolidayInstance | null {
  if (def.dateFixed) {
    return {
      slug: def.slug,
      name: def.name,
      localName: def.localName,
      description: def.description,
      countryCode: def.countryCode,
      regionCode: def.regionCode,
      type: def.type,
      date: `${year}-${def.dateFixed}`,
      year,
    };
  }

  if (def.recurrenceRule) {
    if (def.recurrenceRule.startsWith("easter")) {
      const easter = computeEaster(year);
      const base = new Date(year, easter.month - 1, easter.day);
      const offset = def.recurrenceRule.includes(":+")
        ? parseInt(def.recurrenceRule.split(":+")[1], 10)
        : 0;
      if (offset > 0) {
        base.setDate(base.getDate() + offset);
      }
      return {
        slug: def.slug,
        name: def.name,
        localName: def.localName,
        description: def.description,
        countryCode: def.countryCode,
        regionCode: def.regionCode,
        type: def.type,
        date: `${base.getFullYear()}-${pad(base.getMonth() + 1)}-${pad(base.getDate())}`,
        year,
      };
    }

    if (def.recurrenceRule.startsWith("weekday:")) {
      const parts = def.recurrenceRule.split(":");
      if (parts.length === 5) {
        const nth = parseInt(parts[1], 10);
        const dow = parseInt(parts[2], 10);
        const month = parseInt(parts[3], 10);
        const dateStr = getNthWeekdayDate(year, nth, dow, month);
        return {
          slug: def.slug,
          name: def.name,
          localName: def.localName,
          description: def.description,
          countryCode: def.countryCode,
          regionCode: def.regionCode,
          type: def.type,
          date: dateStr,
          year,
        };
      }
    }

    if (def.recurrenceRule.startsWith("islamic:")) {
      const mmdd = def.recurrenceRule.split(":")[1];
      const table = islamicToGregorian[mmdd];
      if (table) {
        const idx = year - 2026;
        if (idx >= 0 && idx < table.length) {
          return {
            slug: def.slug,
            name: def.name,
            localName: def.localName,
            description: def.description,
            countryCode: def.countryCode,
            regionCode: def.regionCode,
            type: def.type,
            date: table[idx],
            year,
          };
        }
      }
    }

    if (def.recurrenceRule.startsWith("lunar:")) {
      const mmdd = def.recurrenceRule.split(":")[1];
      const table = lunarToGregorian[mmdd];
      if (table) {
        const idx = year - 2026;
        if (idx >= 0 && idx < table.length) {
          return {
            slug: def.slug,
            name: def.name,
            localName: def.localName,
            description: def.description,
            countryCode: def.countryCode,
            regionCode: def.regionCode,
            type: def.type,
            date: table[idx],
            year,
          };
        }
      }
    }
  }

  return null;
}

let _definitions: HolidayDefinition[] | null = null;

export function setHolidayDefinitions(defs: HolidayDefinition[]): void {
  _definitions = defs;
}

export function getAllDefinitions(): HolidayDefinition[] {
  if (_definitions) return _definitions;
  return [];
}

export function getHolidaysForCountry(countryCode: string, year: number): HolidayInstance[] {
  return getHolidayDefinitionsForCountry(countryCode)
    .map((def) => computeHoliday(def, year))
    .filter((h): h is HolidayInstance => h !== null);
}

export function getHolidayDefinitionsForCountry(countryCode: string): HolidayDefinition[] {
  return getAllDefinitions().filter((d) => d.countryCode === countryCode);
}

export function getAllHolidaySlugs(): string[] {
  return Array.from(new Set(getAllDefinitions().map((d) => d.slug))).sort();
}

export function getHolidayDefinitionBySlug(slug: string): HolidayDefinition | null {
  return getAllDefinitions().find((d) => d.slug === slug) ?? null;
}
