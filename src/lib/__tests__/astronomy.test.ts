import { describe, it, expect } from "vitest";
import { calculateSunriseSunset, calculateMoonPhase, calculateEclipses } from "../astronomy";

describe("calculateSunriseSunset", () => {
  it("returns reasonable values for New York in summer", () => {
    const date = new Date("2026-06-21T12:00:00Z");
    const result = calculateSunriseSunset(40.7128, -74.006, date);
    expect(result.sunrise).toBeGreaterThan(8);
    expect(result.sunrise).toBeLessThan(11);
    expect(result.sunset).toBeGreaterThan(18);
    expect(result.sunset).toBeLessThan(26);
    expect(result.dayLength).toBeGreaterThan(12);
  });

  it("returns shorter day in winter", () => {
    const summer = calculateSunriseSunset(40.7128, -74.006, new Date("2026-06-21T12:00:00Z"));
    const winter = calculateSunriseSunset(40.7128, -74.006, new Date("2026-12-21T12:00:00Z"));
    expect(winter.dayLength).toBeLessThan(summer.dayLength);
  });
});

describe("calculateMoonPhase", () => {
  it("returns a valid phase for any date", () => {
    const result = calculateMoonPhase(new Date("2026-03-14T12:00:00Z"));
    expect(["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"]).toContain(result.phase);
    expect(result.illumination).toBeGreaterThanOrEqual(0);
    expect(result.illumination).toBeLessThanOrEqual(100);
    expect(result.age).toBeGreaterThanOrEqual(0);
    expect(result.age).toBeLessThanOrEqual(30);
  });
});

describe("calculateEclipses", () => {
  it("returns known eclipses for 2026", () => {
    const eclipses = calculateEclipses(2026);
    expect(eclipses.length).toBeGreaterThanOrEqual(2);
    expect(eclipses.some(e => e.date === "2026-03-14")).toBe(true);
  });

  it("returns fallback eclipses for unknown years", () => {
    const eclipses = calculateEclipses(2035);
    expect(eclipses.length).toBeGreaterThanOrEqual(2);
  });
});
