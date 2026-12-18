"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

const localeNames: Record<string, string> = {
  en: "EN",
  fr: "FR",
  ar: "AR",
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
        className="h-11 w-14 sm:h-9 sm:w-14 rounded-lg border-border text-base sm:text-xs flex items-center justify-between border bg-background px-2 py-2 ring-offset-background"
      >
      {Object.entries(localeNames).map(([code, name]) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
