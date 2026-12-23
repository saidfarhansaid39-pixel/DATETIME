import { WEATHER_CODES } from "@/lib/weather-types";

export interface HistoricalWeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  tempAverage: number;
  precipitation: number;
  windSpeedMax: number;
  code: number;
  description: string;
  icon: string;
}

export interface HistoricalWeatherSummary {
  days: number;
  avgTemp: number;
  maxTemp: number;
  minTemp: number;
  totalPrecipitation: number;
  maxWind: number;
}

export interface OpenMeteoArchiveResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    temperature_2m_mean: number[];
    precipitation_sum: number[];
    wind_speed_10m_max: number[];
    weather_code: number[];
  };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 366;

export function isValidIsoDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export interface HistoryQuery {
  lat: number;
  lng: number;
  start: string;
  end: string;
}

/** Validates and clamps a historical weather query to Open-Meteo's archive limits. */
export function normalizeHistoryQuery(input: {
  lat: string | number | null;
  lng: string | number | null;
  start: string | null;
  end: string | null;
  now?: Date;
}): HistoryQuery | null {
  const lat = Number(input.lat);
  const lng = Number(input.lng);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return null;
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return null;
  if (!input.start || !input.end || !isValidIsoDate(input.start) || !isValidIsoDate(input.end)) return null;

  const now = input.now ?? new Date();
  const earliest = "1940-01-01";
  // Archive data has a ~5-day delay.
  const latest = new Date(now.getTime() - 5 * 86400000).toISOString().slice(0, 10);
  const start = input.start < earliest ? earliest : input.start;
  const end = input.end > latest ? latest : input.end;
  if (start > end) return null;

  const startMs = Date.parse(`${start}T00:00:00Z`);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  if ((endMs - startMs) / 86400000 > MAX_RANGE_DAYS) return null;

  return { lat, lng, start, end };
}

export function getDefaultHistoryRange(reference: Date = new Date()): { start: string; end: string } {
  const end = new Date(reference.getTime() - 5 * 86400000).toISOString().slice(0, 10);
  const start = new Date(reference.getTime() - 34 * 86400000).toISOString().slice(0, 10);
  return { start, end };
}

export function getLatestArchiveDate(reference: Date = new Date()): string {
  return new Date(reference.getTime() - 5 * 86400000).toISOString().slice(0, 10);
}

export function buildArchiveUrl(query: HistoryQuery): string {
  const params = new URLSearchParams({
    latitude: String(query.lat),
    longitude: String(query.lng),
    start_date: query.start,
    end_date: query.end,
    daily: "temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,wind_speed_10m_max,weather_code",
    timezone: "auto",
  });
  return `https://archive-api.open-meteo.com/v1/archive?${params.toString()}`;
}

export function mapHistoricalWeather(raw: OpenMeteoArchiveResponse): HistoricalWeatherDay[] {
  const d = raw.daily;
  if (!d || !Array.isArray(d.time)) return [];
  return d.time.map((date, i) => {
    const code = d.weather_code?.[i] ?? 0;
    const info = WEATHER_CODES[code] ?? { description: "Unknown", icon: "❓" };
    return {
      date,
      tempMax: d.temperature_2m_max?.[i] ?? 0,
      tempMin: d.temperature_2m_min?.[i] ?? 0,
      tempAverage: d.temperature_2m_mean?.[i] ?? ((d.temperature_2m_max?.[i] ?? 0) + (d.temperature_2m_min?.[i] ?? 0)) / 2,
      precipitation: d.precipitation_sum?.[i] ?? 0,
      windSpeedMax: d.wind_speed_10m_max?.[i] ?? 0,
      code,
      description: info.description,
      icon: info.icon,
    };
  });
}

export function summarizeHistoricalWeather(days: HistoricalWeatherDay[]): HistoricalWeatherSummary | null {
  if (days.length === 0) return null;
  const avgTemp = days.reduce((s, d) => s + d.tempAverage, 0) / days.length;
  return {
    days: days.length,
    avgTemp,
    maxTemp: Math.max(...days.map((d) => d.tempMax)),
    minTemp: Math.min(...days.map((d) => d.tempMin)),
    totalPrecipitation: days.reduce((s, d) => s + d.precipitation, 0),
    maxWind: Math.max(...days.map((d) => d.windSpeedMax)),
  };
}
