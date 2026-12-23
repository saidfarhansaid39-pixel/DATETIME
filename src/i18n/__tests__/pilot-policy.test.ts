import { describe, expect, it } from "vitest";
import { getPilotIndexablePaths, isIndexableLocalePath, isPilotLimitedLocale } from "../pilot-policy";
import { getRobotsForLocalePath } from "@/lib/seo-helpers";
import { locales } from "@/i18n/locale-registry";

describe("pilot policy", () => {
  it("treats non-pilot locales as fully indexable", () => {
    expect(isPilotLimitedLocale("en")).toBe(false);
    expect(isIndexableLocalePath("en", "/anything")).toBe(true);
  });

  it("limits en-gb to pilot allowlist", () => {
    expect(isPilotLimitedLocale("en-gb")).toBe(true);
    expect(isIndexableLocalePath("en-gb", "/converters/currency")).toBe(true);
    expect(isIndexableLocalePath("en-gb", "/time/city/london")).toBe(true);
    expect(isIndexableLocalePath("en-gb", "/time/city/paris")).toBe(false);
    expect(isIndexableLocalePath("en-gb", "/calculators/finance")).toBe(false);
  });

  it("limits en-us to pilot allowlist", () => {
    expect(isPilotLimitedLocale("en-us")).toBe(true);
    expect(isIndexableLocalePath("en-us", "/time/city/new-york")).toBe(true);
    expect(isIndexableLocalePath("en-us", "/holidays/us")).toBe(true);
    expect(isIndexableLocalePath("en-us", "/time/city/london")).toBe(false);
  });

  it("limits fr-fr to pilot allowlist", () => {
    expect(isPilotLimitedLocale("fr-fr")).toBe(true);
    expect(isIndexableLocalePath("fr-fr", "/time/city/paris")).toBe(true);
    expect(isIndexableLocalePath("fr-fr", "/holidays/fr")).toBe(true);
    expect(isIndexableLocalePath("fr-fr", "/time/city/london")).toBe(false);
  });

  it("limits de-de to pilot allowlist", () => {
    expect(isPilotLimitedLocale("de-de")).toBe(true);
    expect(isIndexableLocalePath("de-de", "/time/city/berlin")).toBe(true);
    expect(isIndexableLocalePath("de-de", "/holidays/de")).toBe(true);
    expect(isIndexableLocalePath("de-de", "/time/city/paris")).toBe(false);
  });

  it("limits es-es to pilot allowlist", () => {
    expect(isPilotLimitedLocale("es-es")).toBe(true);
    expect(isIndexableLocalePath("es-es", "/time/city/madrid")).toBe(true);
    expect(isIndexableLocalePath("es-es", "/holidays/es")).toBe(true);
    expect(isIndexableLocalePath("es-es", "/time/city/berlin")).toBe(false);
  });

  it("limits it-it to pilot allowlist", () => {
    expect(isPilotLimitedLocale("it-it")).toBe(true);
    expect(isIndexableLocalePath("it-it", "/time/city/rome")).toBe(true);
    expect(isIndexableLocalePath("it-it", "/holidays/it")).toBe(true);
    expect(isIndexableLocalePath("it-it", "/time/city/madrid")).toBe(false);
  });

  it("limits pt-br to pilot allowlist", () => {
    expect(isPilotLimitedLocale("pt-br")).toBe(true);
    expect(isIndexableLocalePath("pt-br", "/time/city/sao-paulo")).toBe(true);
    expect(isIndexableLocalePath("pt-br", "/holidays/br")).toBe(true);
    expect(isIndexableLocalePath("pt-br", "/time/city/rome")).toBe(false);
  });

  it("limits ar-sa to pilot allowlist", () => {
    expect(isPilotLimitedLocale("ar-sa")).toBe(true);
    expect(isIndexableLocalePath("ar-sa", "/time/city/riyadh")).toBe(true);
    expect(isIndexableLocalePath("ar-sa", "/holidays/sa")).toBe(true);
    expect(isIndexableLocalePath("ar-sa", "/time/city/london")).toBe(false);
  });

  it("limits remaining pilot markets", () => {
    expect(isIndexableLocalePath("ja-jp", "/time/city/tokyo")).toBe(true);
    expect(isIndexableLocalePath("ja-jp", "/time/city/paris")).toBe(false);
    expect(isIndexableLocalePath("en-ca", "/time/city/toronto")).toBe(true);
    expect(isIndexableLocalePath("en-au", "/weather/sydney")).toBe(true);
    expect(isIndexableLocalePath("en-in", "/holidays/in")).toBe(true);
    expect(isIndexableLocalePath("en-in", "/time/city/london")).toBe(false);
  });

  it("every allowlisted pilot path resolves to index: true robots", () => {
    for (const locale of locales) {
      if (!isPilotLimitedLocale(locale)) continue;
      for (const path of getPilotIndexablePaths(locale)) {
        const robots = getRobotsForLocalePath(locale, path);
        expect(robots, `${locale} ${path} should return robots`).toBeDefined();
        const r = robots as { index?: boolean; follow?: boolean };
        expect(r.index, `${locale} ${path} should be indexable`).toBe(true);
        expect(r.follow, `${locale} ${path} should be follow`).toBe(true);
      }
    }
  });
});
