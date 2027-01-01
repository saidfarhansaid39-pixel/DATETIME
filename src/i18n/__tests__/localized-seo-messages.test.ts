import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { locales } from "../locale-registry";

type HomeMessages = {
  home: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: unknown;
    popularLabel?: string;
  };
};

function loadMessages(locale: string): HomeMessages {
  return JSON.parse(readFileSync(`messages/${locale}.json`, "utf8")) as HomeMessages;
}

describe("localized homepage SEO messages", () => {
  it("provides localized SEO title, description, keywords and popular label for every active locale", () => {
    for (const locale of locales) {
      const { home } = loadMessages(locale);
      expect(typeof home.metaTitle, `${locale} metaTitle`).toBe("string");
      expect((home.metaTitle ?? "").length, `${locale} metaTitle length`).toBeGreaterThan(15);
      expect(typeof home.metaDescription, `${locale} metaDescription`).toBe("string");
      expect((home.metaDescription ?? "").length, `${locale} metaDescription length`).toBeGreaterThan(50);
      expect(Array.isArray(home.metaKeywords), `${locale} metaKeywords`).toBe(true);
      expect((home.metaKeywords as unknown[]).length, `${locale} keywords count`).toBeGreaterThanOrEqual(6);
      expect(typeof home.popularLabel, `${locale} popularLabel`).toBe("string");
      expect((home.popularLabel ?? "").length, `${locale} popularLabel length`).toBeGreaterThan(0);
    }
  });

  it("uses native-script keywords for Arabic, French and Spanish markets", () => {
    const ar = loadMessages("ar").home.metaKeywords as string[];
    const fr = loadMessages("fr").home.metaKeywords as string[];
    const es = loadMessages("es-es").home.metaKeywords as string[];
    expect(ar.some((k) => /[\u0600-\u06FF]/.test(k))).toBe(true);
    expect(fr.some((k) => /fuseaux|date|âge|devises/.test(k))).toBe(true);
    expect(es.some((k) => /zonas horarias|fechas|edad|divisas/.test(k))).toBe(true);
  });

  it("does not use question marks in link labels or as replacement for accented characters", () => {
    const linkLabelKeys = [
      "viewWeather",
      "fullDetails",
      "fullCalendar",
      "sunriseSunsetDetails",
      "embeddableWidgetsGuide",
      "freeApiDocs",
      "viewAllCount",
      "viewAllCities",
      "fullCityDetails",
      "viewFullCityDetails",
      "countryDetails",
      "countryDetailsArrow",
    ];
    for (const locale of locales) {
      const { toolExtras } = loadMessages(locale) as unknown as { toolExtras: Record<string, string> };
      for (const key of linkLabelKeys) {
        expect(toolExtras[key] ?? "", `${locale}.toolExtras.${key} link label`).not.toMatch(/[?？؟→←]\s*$/u);
      }
      expect(toolExtras.viewAllCities, `${locale}.viewAllCities`).toContain("{count}");
      for (const key of [
        "faqHolidayWhenQ", "faqHolidayWhenA", "faqTimezonesQ", "faqTimezonesA",
        "faqCityTimeDiffQ", "faqCityTimeDiffA", "faqCityLargerQ", "faqCityLargerA",
        "faqCountryDiffQ", "faqCountryDiffA", "faqDistanceQ", "faqDistanceA",
        "faqFlightQ", "faqFlightA", "faqCurrencyQ", "faqCurrencyA",
        "faqPhoneCodeQ", "faqPhoneCodeA",
      ]) {
        expect(typeof toolExtras[key], `${locale}.toolExtras.${key}`).toBe("string");
        expect(toolExtras[key].length, `${locale}.toolExtras.${key} length`).toBeGreaterThan(10);
      }
      expect(toolExtras.isoWeek ?? "", `${locale} isoWeek`).not.toMatch(/\?/u);
    }
    expect(loadMessages("es-es") as unknown as { common: { openMenu: string; closeMenu: string } })
      .toMatchObject({ common: { openMenu: "Abrir menú", closeMenu: "Cerrar menú" } });
    expect((loadMessages("fr") as unknown as { toolExtras: { humidity: string } }).toolExtras.humidity).toBe("Humidité");
    expect((loadMessages("it-it") as unknown as { toolExtras: { cities: string } }).toolExtras.cities).toBe("Città");
  });

  it("keeps ICU placeholders and clean Unicode characters in localized messages", { timeout: 15000 }, () => {
    const en = loadMessages("en");
    const placeholders = (value: string) => (value.match(/\{[^{}]+\}/g) || []).sort().join(",");
    const flatten = (obj: Record<string, unknown>, prefix = "", out: Record<string, unknown> = {}): Record<string, unknown> => {
      for (const [key, value] of Object.entries(obj)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === "object" && !Array.isArray(value)) {
          flatten(value as Record<string, unknown>, path, out);
        } else {
          out[path] = value;
        }
      }
      return out;
    };
    const enFlat = flatten(en as unknown as Record<string, unknown>);
    for (const locale of locales) {
      const flat = flatten(loadMessages(locale) as unknown as Record<string, unknown>);
      for (const [key, enValue] of Object.entries(enFlat)) {
        const value = flat[key];
        if (typeof value !== "string" || typeof enValue !== "string") continue;
        expect(value, `${locale}.${key} private-use chars`).not.toMatch(/[\uE000-\uF8FF]/u);
        expect(placeholders(value), `${locale}.${key} placeholders`).toBe(placeholders(enValue));
        expect(value, `${locale}.${key} replacement-char/mojibake`).not.toMatch(/[\uFFFD]|\u00E2\u20AC/u);
        expect(value, `${locale}.${key} broken question-mark corruption`).not.toMatch(/\?\?|(?<=\p{L})\?(?=\p{L})|(?<=\p{L})\?\s+(?=\p{Ll})/u);
        if ((locale === "ar" || locale === "ar-sa") && key.startsWith("toolExtras.") && placeholders(value)) {
          expect(value, `${locale}.${key} numeric placeholder artifacts`).not.toMatch(/(?<![\d{.])\b(?:0(?:\.000)?|000|1)\b(?![\d}])/);
        }
      }
    }
  });
});
