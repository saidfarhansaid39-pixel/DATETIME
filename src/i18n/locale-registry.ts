export type LocaleDirection = "ltr" | "rtl";

export type MarketStatus = "active" | "planned";

export interface MarketConfig {
  /** Route locale segment used in URLs, e.g. "en", "en-us". Keep existing segments stable. */
  locale: string;
  /** BCP-47 hreflang tag, e.g. "en", "en-US". */
  hreflang: string;
  /** HTML lang tag. */
  htmlLang: string;
  /** ISO 639-1 language. */
  language: string;
  /** ISO 3166-1 alpha-2 region, or null for language-default locale. */
  region: string | null;
  /** Human label for admin/docs. */
  label: string;
  direction: LocaleDirection;
  /** Whether this locale is routable/indexable now. Only active locales may appear in routing/sitemap/hreflang. */
  status: MarketStatus;
  /** Default locale for the same language (used for fallback planning). */
  languageDefault: string;
  /** Optional content defaults for market-specific pages. */
  defaults: {
    dateFormat: string;
    timeFormat: "12h" | "24h";
    weekStartsOn: 0 | 1 | 6;
    currency: string;
    primaryTimeZones: string[];
  };
}

const MARKET_REGISTRY = [
  // Active (existing, indexed). Do not rename or remove.
  {
    locale: "en",
    hreflang: "en",
    htmlLang: "en",
    language: "en",
    region: null,
    label: "English (Global)",
    direction: "ltr",
    status: "active",
    languageDefault: "en",
    defaults: { dateFormat: "YYYY-MM-DD", timeFormat: "24h", weekStartsOn: 1, currency: "USD", primaryTimeZones: ["UTC"] },
  },
  {
    locale: "fr",
    hreflang: "fr",
    htmlLang: "fr",
    language: "fr",
    region: null,
    label: "Français (Global)",
    direction: "ltr",
    status: "active",
    languageDefault: "fr",
    defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 1, currency: "EUR", primaryTimeZones: ["Europe/Paris"] },
  },
  {
    locale: "ar",
    hreflang: "ar",
    htmlLang: "ar",
    language: "ar",
    region: null,
    label: "العربية (Global)",
    direction: "rtl",
    status: "active",
    languageDefault: "ar",
    defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 6, currency: "SAR", primaryTimeZones: ["Asia/Riyadh"] },
  },

  // Planned country markets (requested). Not routable until localized content exists.
  { locale: "en-us", hreflang: "en-US", htmlLang: "en-US", language: "en", region: "US", label: "English (United States)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "MM/DD/YYYY", timeFormat: "12h", weekStartsOn: 0, currency: "USD", primaryTimeZones: ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles"] } },
  { locale: "en-gb", hreflang: "en-GB", htmlLang: "en-GB", language: "en", region: "GB", label: "English (United Kingdom)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 1, currency: "GBP", primaryTimeZones: ["Europe/London"] } },
  { locale: "en-ca", hreflang: "en-CA", htmlLang: "en-CA", language: "en", region: "CA", label: "English (Canada)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "YYYY-MM-DD", timeFormat: "12h", weekStartsOn: 0, currency: "CAD", primaryTimeZones: ["America/Toronto", "America/Vancouver"] } },
  { locale: "en-au", hreflang: "en-AU", htmlLang: "en-AU", language: "en", region: "AU", label: "English (Australia)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "12h", weekStartsOn: 1, currency: "AUD", primaryTimeZones: ["Australia/Sydney", "Australia/Perth"] } },
  { locale: "en-in", hreflang: "en-IN", htmlLang: "en-IN", language: "en", region: "IN", label: "English (India)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "12h", weekStartsOn: 1, currency: "INR", primaryTimeZones: ["Asia/Kolkata"] } },
  { locale: "fr-fr", hreflang: "fr-FR", htmlLang: "fr-FR", language: "fr", region: "FR", label: "Français (France)", direction: "ltr", status: "active", languageDefault: "fr", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 1, currency: "EUR", primaryTimeZones: ["Europe/Paris"] } },
  { locale: "de-de", hreflang: "de-DE", htmlLang: "de-DE", language: "de", region: "DE", label: "Deutsch (Deutschland)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD.MM.YYYY", timeFormat: "24h", weekStartsOn: 1, currency: "EUR", primaryTimeZones: ["Europe/Berlin"] } },
  { locale: "es-es", hreflang: "es-ES", htmlLang: "es-ES", language: "es", region: "ES", label: "Español (España)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 1, currency: "EUR", primaryTimeZones: ["Europe/Madrid"] } },
  { locale: "it-it", hreflang: "it-IT", htmlLang: "it-IT", language: "it", region: "IT", label: "Italiano (Italia)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 1, currency: "EUR", primaryTimeZones: ["Europe/Rome"] } },
  { locale: "pt-br", hreflang: "pt-BR", htmlLang: "pt-BR", language: "pt", region: "BR", label: "Português (Brasil)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "24h", weekStartsOn: 0, currency: "BRL", primaryTimeZones: ["America/Sao_Paulo"] } },
  { locale: "ar-sa", hreflang: "ar-SA", htmlLang: "ar-SA", language: "ar", region: "SA", label: "العربية (السعودية)", direction: "rtl", status: "active", languageDefault: "ar", defaults: { dateFormat: "DD/MM/YYYY", timeFormat: "12h", weekStartsOn: 0, currency: "SAR", primaryTimeZones: ["Asia/Riyadh"] } },
  { locale: "ja-jp", hreflang: "ja-JP", htmlLang: "ja-JP", language: "ja", region: "JP", label: "日本語 (日本)", direction: "ltr", status: "active", languageDefault: "en", defaults: { dateFormat: "YYYY/MM/DD", timeFormat: "24h", weekStartsOn: 0, currency: "JPY", primaryTimeZones: ["Asia/Tokyo"] } },
] as const satisfies readonly MarketConfig[];

export const marketRegistry: readonly MarketConfig[] = MARKET_REGISTRY;

export const activeMarkets = marketRegistry.filter((m): m is MarketConfig & { status: "active" } => m.status === "active");
export const plannedMarkets = marketRegistry.filter((m) => m.status === "planned");

export const locales = activeMarkets.map((m) => m.locale);
export const defaultLocale = "en";

export function getMarketByLocale(locale: string): MarketConfig | undefined {
  return marketRegistry.find((m) => m.locale === locale);
}

export function getActiveMarketByLocale(locale: string): MarketConfig | undefined {
  return activeMarkets.find((m) => m.locale === locale);
}

export function isActiveLocale(locale: string): boolean {
  return activeMarkets.some((m) => m.locale === locale);
}

export function getHreflang(locale: string): string {
  return getMarketByLocale(locale)?.hreflang ?? locale;
}

export function getDirection(locale: string): LocaleDirection {
  return getMarketByLocale(locale)?.direction ?? "ltr";
}

export function getHtmlLang(locale: string): string {
  return getMarketByLocale(locale)?.htmlLang ?? locale;
}

export function getOgLocale(locale: string): string {
  const map: Record<string, string> = {
    en: "en_US",
    "en-us": "en_US",
    "en-gb": "en_GB",
    "en-ca": "en_CA",
    "en-au": "en_AU",
    "en-in": "en_IN",
    fr: "fr_FR",
    "fr-fr": "fr_FR",
    "de-de": "de_DE",
    "es-es": "es_ES",
    "it-it": "it_IT",
    "pt-br": "pt_BR",
    ar: "ar_SA",
    "ar-sa": "ar_SA",
    "ja-jp": "ja_JP",
  };
  return map[locale] ?? "en_US";
}
