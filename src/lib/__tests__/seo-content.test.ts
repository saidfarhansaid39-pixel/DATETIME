import { describe, it, expect } from "vitest";
import {
  generateAboutSection,
  generateFAQs,
  generateDescription,
} from "../seo-content";
import type { City, Country, Timezone } from "../types";
import type { AstronomyData } from "../astronomy";
import type { HolidayData } from "@/data/holidays";

const mockCity: City = {
  slug: "new-york",
  name: "New York",
  countryCode: "US",
  countryName: "United States",
  timezone: "America/New_York",
  lat: 40.7128,
  lng: -74.006,
  population: 8336817,
  elevation: 10,
  region: "New York",
};

const mockCountry: Country = {
  code: "US",
  name: "United States",
  nativeName: "United States",
  flag: "🇺🇸",
  capital: "Washington, D.C.",
  currency: "USD",
  phoneCode: "+1",
  region: "Americas",
  subregion: "North America",
  timezones: ["America/New_York"],
  languages: ["en"],
};

const mockTz: Timezone = {
  id: "1",
  name: "America/New_York",
  abbreviation: "EST",
  offset: "-05:00",
  offsetMinutes: -300,
  hasDST: true,
};

const mockAstronomy: AstronomyData = {
  sunrise: "6:30 AM",
  sunset: "7:15 PM",
  dayLength: "12h 45m",
  moonPhase: "Waxing Gibbous",
  moonIllumination: 75,
  moonrise: "3:00 PM",
  moonset: "2:00 AM",
  goldenHour: "7:00 PM",
  blueHour: "6:30 AM",
  solarNoon: "12:45 PM",
  moonIcon: "🌔",
};

const mockHolidays: HolidayData[] = [
  {
    date: "2026-01-01",
    name: "New Year's Day",
    localName: "New Year's Day",
    description: "The first day of the Gregorian year.",
    countries: ["US"],
    type: "public",
  },
  {
    date: "2026-07-04",
    name: "Independence Day",
    localName: "Independence Day",
    description: "Celebrates the adoption of the Declaration of Independence.",
    countries: ["US"],
    type: "public",
  },
];

describe("generateAboutSection", () => {
  it("returns heading containing city name", () => {
    const result = generateAboutSection(mockCity, mockCountry, mockTz, mockAstronomy);
    expect(result.heading).toContain("New York");
  });

  it("returns 3-4 paragraphs", () => {
    const result = generateAboutSection(mockCity, mockCountry, mockTz, mockAstronomy);
    expect(result.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(result.paragraphs.length).toBeLessThanOrEqual(4);
  });
});

describe("generateDescription", () => {
  it("returns a non-empty string under 200 chars", () => {
    const desc = generateDescription(mockCity, mockCountry.name, mockTz);
    expect(desc.length).toBeGreaterThan(0);
    expect(desc.length).toBeLessThan(200);
  });

  it("includes city name in output", () => {
    const desc = generateDescription(mockCity, mockCountry.name, mockTz);
    expect(desc).toContain("New York");
  });
});

describe("generateFAQs", () => {
  it("returns 5-7 items", () => {
    const faqs = generateFAQs(mockCity, mockCountry, mockTz, mockAstronomy, mockHolidays);
    expect(faqs.length).toBeGreaterThanOrEqual(5);
    expect(faqs.length).toBeLessThanOrEqual(7);
  });

  it("each item has question and answer", () => {
    const faqs = generateFAQs(mockCity, mockCountry, mockTz, mockAstronomy, mockHolidays);
    for (const item of faqs) {
      expect(item).toHaveProperty("question");
      expect(item).toHaveProperty("answer");
      expect(typeof item.question).toBe("string");
      expect(typeof item.answer).toBe("string");
      expect(item.question.length).toBeGreaterThan(0);
      expect(item.answer.length).toBeGreaterThan(0);
    }
  });
});
