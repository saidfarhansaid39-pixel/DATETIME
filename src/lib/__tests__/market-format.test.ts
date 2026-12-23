import { describe, expect, it } from "vitest";
import { getDefaultCurrency, getMarketDefaults, getPrimaryTimeZones } from "../market-format";

describe("market-format", () => {
  it("returns defaults for active locales", () => {
    expect(getDefaultCurrency("en")).toBe("USD");
    expect(getDefaultCurrency("fr")).toBe("EUR");
    expect(getDefaultCurrency("ar")).toBe("SAR");
  });

  it("returns market defaults for planned markets (config only)", () => {
    expect(getDefaultCurrency("en-gb")).toBe("GBP");
    expect(getPrimaryTimeZones("en-au")).toContain("Australia/Sydney");
    expect(getMarketDefaults("ja-jp").dateFormat).toBe("YYYY/MM/DD");
  });

  it("falls back to default locale for unknown locale", () => {
    expect(getDefaultCurrency("xx-zz")).toBe("USD");
  });
});
