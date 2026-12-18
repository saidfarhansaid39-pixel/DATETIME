import type { Metadata } from "next";
import { locales, defaultLocale } from "@/i18n/request";

const BASE_URL = "https://datetimefrom.com";

export function getAlternates(
  locale: string,
  path: string,
  canonicalPath?: string
): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `${BASE_URL}/${loc}${path}`;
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
