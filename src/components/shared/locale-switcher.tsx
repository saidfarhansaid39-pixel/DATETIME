"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { activeMarkets } from "@/i18n/locale-registry";

const localeNames: Record<string, string> = {
  en: "English",
  fr: "Fran\u00e7ais",
  ar: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629",
  "en-us": "English (US)",
  "en-gb": "English (UK)",
  "en-ca": "English (CA)",
  "en-au": "English (AU)",
  "en-in": "English (IN)",
  "fr-fr": "Fran\u00e7ais (FR)",
  "de-de": "Deutsch",
  "es-es": "Espa\u00f1ol",
  "it-it": "Italiano",
  "pt-br": "Portugu\u00eas (BR)",
  "ar-sa": "\u0627\u0644\u0639\u0631\u0628\u064a\u0629 (SA)",
  "ja-jp": "\u65e5\u672c\u8a9e",
};

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    router.replace(pathname, { locale: e.target.value });
  };

  return (
    <select
      value={locale}
      onChange={handleChange}
      aria-label={t("language")}
      className="h-11 max-w-[9.5rem] sm:h-9 rounded-lg border border-border bg-background px-2 py-2 text-sm ring-offset-background"
    >
      {activeMarkets.map((m) => (
        <option key={m.locale} value={m.locale}>
          {localeNames[m.locale] ?? m.label}
        </option>
      ))}
    </select>
  );
}
