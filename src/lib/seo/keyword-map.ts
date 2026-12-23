import { marketRegistry, type MarketConfig } from "@/i18n/locale-registry";

export type KeywordIntent = "tool" | "reference" | "comparison" | "local";

export interface KeywordMapping {
  /** Stable page path without locale prefix, e.g. "/time/world-clock". */
  path: string;
  intent: KeywordIntent;
  /** Primary keyword template per language. Use "{city}", "{country}", "{year}" placeholders when applicable. */
  keywords: Record<string, string[]>;
  /** Markets where this page is eligible for indexing once localized. */
  eligibleMarkets: string[];
  /** Notes for localization/content requirements before enabling a market. */
  localizationNotes: string;
}

const ACTIVE = marketRegistry.filter((m) => m.status === "active").map((m) => m.locale);

export const keywordMap: KeywordMapping[] = [
  { path: "/", intent: "tool", keywords: { en: ["world clock", "time converter", "date calculator"], fr: ["horloge mondiale", "convertisseur de fuseau horaire"], ar: ["الساعة العالمية", "محول الوقت"] }, eligibleMarkets: ACTIVE, localizationNotes: "Localize hero/value props and featured tools per market." },
  { path: "/time/world-clock", intent: "tool", keywords: { en: ["world clock", "current time around the world"], fr: ["horloge mondiale", "heure actuelle dans le monde"], ar: ["ساعة عالمية", "الوقت الحالي حول العالم"] }, eligibleMarkets: ACTIVE, localizationNotes: "Default cities should reflect market relevance." },
  { path: "/time/timezone-converter", intent: "tool", keywords: { en: ["time zone converter", "convert time zones"], fr: ["convertisseur de fuseau horaire"], ar: ["محول المناطق الزمنية"] }, eligibleMarkets: ACTIVE, localizationNotes: "Preselect market-relevant time zones." },
  { path: "/time/city/[slug]", intent: "local", keywords: { en: ["current time in {city}", "time in {city}"], fr: ["heure actuelle à {city}", "heure à {city}"], ar: ["الوقت الحالي في {city}", "الساعة في {city}"] }, eligibleMarkets: ACTIVE, localizationNotes: "Primary city-time URL. Avoid duplicating intent with alternate URL families." },
  { path: "/weather/[city]", intent: "local", keywords: { en: ["weather in {city}", "{city} forecast"], fr: ["météo à {city}", "prévisions {city}"], ar: ["الطقس في {city}", "توقعات {city}"] }, eligibleMarkets: ACTIVE, localizationNotes: "Use local units/date formats and localized condition labels." },
  { path: "/converters/currency", intent: "tool", keywords: { en: ["currency converter", "exchange rate"], fr: ["convertisseur de devises", "taux de change"], ar: ["محول العملات", "سعر الصرف"] }, eligibleMarkets: ACTIVE, localizationNotes: "Default base/target currency should follow market defaults." },
  { path: "/holidays/[country]", intent: "local", keywords: { en: ["{country} holidays", "public holidays in {country}"], fr: ["jours fériés {country}"], ar: ["عطلات {country}"] }, eligibleMarkets: ACTIVE, localizationNotes: "Holiday names and descriptions must be localized and source-backed." },
  { path: "/calendar/on-this-day", intent: "reference", keywords: { en: ["on this day in history", "what happened today in history"], fr: ["ce jour dans l'histoire"], ar: ["في مثل هذا اليوم"] }, eligibleMarkets: ACTIVE, localizationNotes: "UI localized; source event text may remain English until translated source exists." },
  { path: "/timers/new-year", intent: "tool", keywords: { en: ["new year countdown", "who celebrates new year first"], fr: ["compte à rebours nouvel an"], ar: ["عدّاد السنة الجديدة"] }, eligibleMarkets: ACTIVE, localizationNotes: "Show market-relevant cities/time zones first." },
];

export function getKeywordMapping(path: string): KeywordMapping | undefined {
  return keywordMap.find((m) => m.path === path);
}

export function getEligibleMarkets(path: string): MarketConfig[] {
  const mapping = getKeywordMapping(path);
  if (!mapping) return [];
  return marketRegistry.filter((m) => mapping.eligibleMarkets.includes(m.locale));
}
