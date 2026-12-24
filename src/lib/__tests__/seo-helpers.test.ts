import { describe, expect, it } from "vitest";
import { getAlternates, getLocalizedUrl } from "../seo-helpers";

describe("seo-helpers", () => {
  it("builds canonical, hreflang and x-default for active locales", () => {
    const alternates = getAlternates("en", "/time/world-clock");
    expect(alternates?.canonical).toBe("https://timedate.online/en/time/world-clock");
    expect(alternates?.languages).toMatchObject({
      en: "https://timedate.online/en/time/world-clock",
      fr: "https://timedate.online/fr/time/world-clock",
      ar: "https://timedate.online/ar/time/world-clock",
      "en-US": "https://timedate.online/en-us/time/world-clock",
      "en-GB": "https://timedate.online/en-gb/time/world-clock",
      "en-CA": "https://timedate.online/en-ca/time/world-clock",
      "en-AU": "https://timedate.online/en-au/time/world-clock",
      "en-IN": "https://timedate.online/en-in/time/world-clock",
      "fr-FR": "https://timedate.online/fr-fr/time/world-clock",
      "de-DE": "https://timedate.online/de-de/time/world-clock",
      "es-ES": "https://timedate.online/es-es/time/world-clock",
      "it-IT": "https://timedate.online/it-it/time/world-clock",
      "pt-BR": "https://timedate.online/pt-br/time/world-clock",
      "ar-SA": "https://timedate.online/ar-sa/time/world-clock",
      "ja-JP": "https://timedate.online/ja-jp/time/world-clock",
      "x-default": "https://timedate.online/en/time/world-clock",
    });
  });

  it("omits non-indexable pilot locale from hreflang cluster", () => {
    const alternates = getAlternates("en", "/calculators/finance");
    expect(alternates?.languages).toMatchObject({
      en: "https://timedate.online/en/calculators/finance",
      fr: "https://timedate.online/fr/calculators/finance",
      ar: "https://timedate.online/ar/calculators/finance",
      "x-default": "https://timedate.online/en/calculators/finance",
    });
    expect((alternates?.languages as Record<string, string>)["en-GB"]).toBeUndefined();
  });

  it("supports canonicalPath override", () => {
    const alternates = getAlternates("fr", "/time/city/london", "/time/city/london");
    expect(alternates?.canonical).toBe("https://timedate.online/fr/time/city/london");
  });

  it("builds localized URL", () => {
    expect(getLocalizedUrl("ar", "/converters/currency")).toBe("https://timedate.online/ar/converters/currency");
  });
});
