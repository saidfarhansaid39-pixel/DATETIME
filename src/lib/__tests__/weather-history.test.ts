import { describe, expect, it } from "vitest";
import {
  buildArchiveUrl,
  isValidIsoDate,
  mapHistoricalWeather,
  normalizeHistoryQuery,
  summarizeHistoricalWeather,
} from "@/lib/weather-history";

describe("weather-history", () => {
  const now = new Date("2026-12-24T12:00:00Z");

  it("validates ISO dates strictly", () => {
    expect(isValidIsoDate("2026-02-28")).toBe(true);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("2026-2-1")).toBe(false);
  });

  it("normalizes valid queries and builds the archive URL", () => {
    const q = normalizeHistoryQuery({ lat: "40.71", lng: "-74.00", start: "2026-01-01", end: "2026-01-31", now });
    expect(q).toEqual({ lat: 40.71, lng: -74, start: "2026-01-01", end: "2026-01-31" });
    const url = buildArchiveUrl(q!);
    expect(url).toContain("archive-api.open-meteo.com/v1/archive");
    expect(url).toContain("start_date=2026-01-01");
  });

  it("rejects invalid coordinates, future dates and overly long ranges", () => {
    expect(normalizeHistoryQuery({ lat: "999", lng: "0", start: "2026-01-01", end: "2026-01-02", now })).toBeNull();
    expect(normalizeHistoryQuery({ lat: "0", lng: "0", start: "2026-12-25", end: "2026-12-26", now })).toBeNull();
    expect(normalizeHistoryQuery({ lat: "0", lng: "0", start: "2020-01-01", end: "2026-01-01", now })).toBeNull();
  });

  it("maps and summarizes archive data", () => {
    const days = mapHistoricalWeather({
      daily: {
        time: ["2026-01-01", "2026-01-02"],
        temperature_2m_max: [5, 7],
        temperature_2m_min: [-2, 0],
        temperature_2m_mean: [1.5, 3.5],
        precipitation_sum: [2.4, 0],
        wind_speed_10m_max: [18, 12],
        weather_code: [0, 61],
      },
    });
    expect(days).toHaveLength(2);
    expect(days[0].description).toBe("Clear sky");
    expect(days[1].description).toBe("Slight rain");
    const summary = summarizeHistoricalWeather(days);
    expect(summary).toEqual({
      days: 2,
      avgTemp: 2.5,
      maxTemp: 7,
      minTemp: -2,
      totalPrecipitation: 2.4,
      maxWind: 18,
    });
  });
});
