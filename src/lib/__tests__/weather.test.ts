import { describe, it, expect } from "vitest";
import { mapWeatherData } from "../weather-types";
import type { OpenMeteoResponse } from "../weather-types";

describe("mapWeatherData", () => {
  const mockResponse: OpenMeteoResponse = {
    latitude: 40.71,
    longitude: -74.01,
    timezone: "America/New_York",
    current_weather: {
      temperature: 22.5,
      windspeed: 15.3,
      winddirection: 180,
      weathercode: 0,
      time: "2026-07-15T12:00",
    },
    hourly: {
      time: ["2026-07-15T12:00"],
      temperature_2m: [22.5],
      relative_humidity_2m: [65],
      apparent_temperature: [21.0],
      precipitation_probability: [10],
      weather_code: [0],
    },
    daily: {
      time: ["2026-07-15"],
      temperature_2m_max: [28],
      temperature_2m_min: [18],
      sunrise: ["2026-07-15T05:30"],
      sunset: ["2026-07-15T20:30"],
      uv_index_max: [7],
    },
  };

  it("maps current weather correctly", () => {
    const result = mapWeatherData(mockResponse);
    expect(result.current.temp).toBe(22.5);
    expect(result.current.feelsLike).toBe(21.0);
    expect(result.current.windSpeed).toBe(15.3);
    expect(result.current.description).toBe("Clear sky");
  });

  it("maps daily forecast correctly", () => {
    const result = mapWeatherData(mockResponse);
    expect(result.daily[0].tempMax).toBe(28);
    expect(result.daily[0].tempMin).toBe(18);
    expect(result.daily[0].uvIndex).toBe(7);
  });

  it("maps hourly data correctly", () => {
    const result = mapWeatherData(mockResponse);
    expect(result.hourly[0].humidity).toBe(65);
    expect(result.hourly[0].precip).toBe(10);
  });
});
