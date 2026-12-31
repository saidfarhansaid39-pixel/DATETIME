import { describe, expect, it } from "vitest";
import {
  activeMarkets,
  defaultLocale,
  getDirection,
  getHreflang,
  getHtmlLang,
  getOgLocale,
  getMarketByLocale,
  isActiveLocale,
  locales,
  marketRegistry,
  plannedMarkets,
} from "../locale-registry";

describe("locale registry", () => {
  it("keeps existing active locales stable and includes approved pilot markets", () => {
    expect(locales).toEqual(["en", "fr", "ar", "en-us", "en-gb", "en-ca", "en-au", "en-in", "fr-fr", "de-de", "es-es", "it-it", "pt-br", "ar-sa", "ja-jp"]);
    expect(defaultLocale).toBe("en");
  });

  it("does not expose non-pilot markets as active locales", () => {
    expect(activeMarkets.map((m) => m.locale)).toEqual(["en", "fr", "ar", "en-us", "en-gb", "en-ca", "en-au", "en-in", "fr-fr", "de-de", "es-es", "it-it", "pt-br", "ar-sa", "ja-jp"]);
    expect(plannedMarkets.length).toBe(0);
    expect(isActiveLocale("en-ca")).toBe(true);
    expect(isActiveLocale("en-us")).toBe(true);
    expect(isActiveLocale("fr-fr")).toBe(true);
  });

  it("contains requested market configurations", () => {
    const codes = marketRegistry.map((m) => m.locale);
    for (const code of ["en-us", "en-gb", "en-ca", "en-au", "fr-fr", "de-de", "es-es", "it-it", "pt-br", "ar-sa", "ja-jp", "en-in"]) {
      expect(codes).toContain(code);
    }
  });

  it("maps html lang, hreflang and direction", () => {
    expect(getHtmlLang("en")).toBe("en");
    expect(getHreflang("en")).toBe("en");
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
    expect(getMarketByLocale("en-gb")?.hreflang).toBe("en-GB");
    expect(getMarketByLocale("en-gb")?.defaults.currency).toBe("GBP");
    expect(getMarketByLocale("en-us")?.hreflang).toBe("en-US");
    expect(getMarketByLocale("en-us")?.defaults.currency).toBe("USD");
    expect(getMarketByLocale("fr-fr")?.hreflang).toBe("fr-FR");
    expect(getMarketByLocale("de-de")?.hreflang).toBe("de-DE");
    expect(getMarketByLocale("es-es")?.hreflang).toBe("es-ES");
    expect(getMarketByLocale("it-it")?.hreflang).toBe("it-IT");
    expect(getMarketByLocale("pt-br")?.hreflang).toBe("pt-BR");
    expect(getMarketByLocale("ar-sa")?.hreflang).toBe("ar-SA");
    expect(getMarketByLocale("ja-jp")?.hreflang).toBe("ja-JP");
    expect(getMarketByLocale("en-ca")?.defaults.currency).toBe("CAD");
    expect(getMarketByLocale("en-au")?.defaults.currency).toBe("AUD");
    expect(getMarketByLocale("en-in")?.defaults.currency).toBe("INR");
  });

  it("maps every active locale to its Open Graph locale", () => {
    const expected: Record<string, string> = {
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
    for (const locale of locales) {
      expect(getOgLocale(locale)).toBe(expected[locale]);
    }
  });
});
