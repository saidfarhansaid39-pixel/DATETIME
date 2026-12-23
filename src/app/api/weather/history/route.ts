import { NextResponse } from "next/server";
import {
  buildArchiveUrl,
  mapHistoricalWeather,
  normalizeHistoryQuery,
  summarizeHistoricalWeather,
  type OpenMeteoArchiveResponse,
} from "@/lib/weather-history";

export const revalidate = 86400;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = normalizeHistoryQuery({
    lat: url.searchParams.get("lat"),
    lng: url.searchParams.get("lng"),
    start: url.searchParams.get("start"),
    end: url.searchParams.get("end"),
  });
  if (!query) {
    return NextResponse.json({ error: "Invalid coordinates or date range" }, { status: 400 });
  }
  try {
    const res = await fetch(buildArchiveUrl(query), {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Weather archive unavailable" }, { status: 502 });
    }
    const days = mapHistoricalWeather((await res.json()) as OpenMeteoArchiveResponse);
    return NextResponse.json({ query, days, summary: summarizeHistoricalWeather(days) });
  } catch {
    return NextResponse.json({ error: "Weather archive unavailable" }, { status: 502 });
  }
}
