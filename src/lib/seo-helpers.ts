import type { Metadata } from "next";
import { defaultLocale, getHreflang, locales } from "@/i18n/locale-registry";
import { isIndexableLocalePath, isPilotLimitedLocale } from "@/i18n/pilot-policy";

const BASE_URL = "https://datetimefrom.com";

export function getAlternates(
  locale: string,
  path: string,
  canonicalPath?: string
): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    if (!isIndexableLocalePath(loc, path)) continue;
    languages[getHreflang(loc)] = `${BASE_URL}/${loc}${path}`;
  }
  // Ensure self is present (indexable page should reference itself)
  if (isIndexableLocalePath(locale, path)) {
    languages[getHreflang(locale)] = `${BASE_URL}/${locale}${path}`;
  }
  languages["x-default"] = `${BASE_URL}/${defaultLocale}${path}`;
  return {
    canonical: `${BASE_URL}/${locale}${canonicalPath ?? path}`,
    languages,
  };
}

export function getLocalizedUrl(locale: string, path: string): string {
  return `${BASE_URL}/${locale}${path}`;
}


export function getRobotsForLocalePath(locale: string, path: string): Metadata["robots"] {
  if (!isPilotLimitedLocale(locale)) return undefined;
  const indexable = isIndexableLocalePath(locale, path);
  return {
    index: indexable,
    follow: true,
    googleBot: {
      index: indexable,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  };
}