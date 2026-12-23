import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { locales as activeLocales, defaultLocale as configuredDefaultLocale } from "./locale-registry";

export const locales = activeLocales;
export const defaultLocale = configuredDefaultLocale;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(locales, requested) ? requested : defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
