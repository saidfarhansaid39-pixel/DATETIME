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
});
