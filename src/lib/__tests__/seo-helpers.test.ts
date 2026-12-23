import { describe, expect, it } from "vitest";
import { getAlternates, getLocalizedUrl } from "../seo-helpers";

describe("seo-helpers", () => {
  it("builds canonical, hreflang and x-default for active locales", () => {
    const alternates = getAlternates("en", "/time/world-clock");
    expect(alternates?.canonical).toBe("https://datetimefrom.com/en/time/world-clock");
    expect(alternates?.languages).toMatchObject({
      en: "https://datetimefrom.com/en/time/world-clock",
      fr: "https://datetimefrom.com/fr/time/world-clock",
      ar: "https://datetimefrom.com/ar/time/world-clock",
      "en-US": "https://datetimefrom.com/en-us/time/world-clock",
      "en-GB": "https://datetimefrom.com/en-gb/time/world-clock",
      "en-CA": "https://datetimefrom.com/en-ca/time/world-clock",
      "en-AU": "https://datetimefrom.com/en-au/time/world-clock",
      "en-IN": "https://datetimefrom.com/en-in/time/world-clock",
      "fr-FR": "https://datetimefrom.com/fr-fr/time/world-clock",
      "de-DE": "https://datetimefrom.com/de-de/time/world-clock",
      "es-ES": "https://datetimefrom.com/es-es/time/world-clock",
      "it-IT": "https://datetimefrom.com/it-it/time/world-clock",
      "pt-BR": "https://datetimefrom.com/pt-br/time/world-clock",
      "ar-SA": "https://datetimefrom.com/ar-sa/time/world-clock",
      "ja-JP": "https://datetimefrom.com/ja-jp/time/world-clock",
      "x-default": "https://datetimefrom.com/en/time/world-clock",
    });
  });

  it("omits non-indexable pilot locale from hreflang cluster", () => {
    const alternates = getAlternates("en", "/calculators/finance");
    expect(alternates?.languages).toMatchObject({
      en: "https://datetimefrom.com/en/calculators/finance",
      fr: "https://datetimefrom.com/fr/calculators/finance",
      ar: "https://datetimefrom.com/ar/calculators/finance",
      "x-default": "https://datetimefrom.com/en/calculators/finance",
    });
    expect((alternates?.languages as Record<string, string>)["en-GB"]).toBeUndefined();
  });

  it("supports canonicalPath override", () => {
    const alternates = getAlternates("fr", "/time/city/london", "/time/city/london");
    expect(alternates?.canonical).toBe("https://datetimefrom.com/fr/time/city/london");
  });

  it("builds localized URL", () => {
    expect(getLocalizedUrl("ar", "/converters/currency")).toBe("https://datetimefrom.com/ar/converters/currency");
  });
});
