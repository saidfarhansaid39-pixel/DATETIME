import { defaultLocale, getMarketByLocale } from "@/i18n/locale-registry";

export function getMarketDefaults(locale: string) {
  return (getMarketByLocale(locale) ?? getMarketByLocale(defaultLocale))!.defaults;
}

export function formatDateForMarket(date: Date, locale: string): string {
  const market = getMarketByLocale(locale) ?? getMarketByLocale(defaultLocale)!;
  const lang = market.hreflang;
  return new Intl.DateTimeFormat(lang, { year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function formatTimeForMarket(date: Date, locale: string, timeZone?: string): string {
  const market = getMarketByLocale(locale) ?? getMarketByLocale(defaultLocale)!;
  return new Intl.DateTimeFormat(market.hreflang, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: market.defaults.timeFormat === "12h",
    timeZone,
  }).format(date);
}

export function getDefaultCurrency(locale: string): string {
  return getMarketDefaults(locale).currency;
}

export function getPrimaryTimeZones(locale: string): string[] {
  return getMarketDefaults(locale).primaryTimeZones;
}
