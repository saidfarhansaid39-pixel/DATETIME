import { NextRequest, NextResponse } from "next/server";

export const revalidate = 86400;

type HistoryEvent = { year: string; description: string };

const FALLBACK: Record<string, HistoryEvent[]> = {
  "01-01": [{ year: "2001", description: "Wikipedia is launched, becoming one of the world's largest reference works." }],
  "02-14": [{ year: "1989", description: "Timeridge Ltd releases the first version of the Acorn Archimedes spreadsheet." }],
  "03-14": [{ year: "1879", description: "Albert Einstein is born in Ulm, Germany." }],
  "04-22": [{ year: "1970", description: "The first Earth Day is celebrated in the United States." }],
  "05-01": [{ year: "1886", description: "A general strike for the eight-hour workday begins in Chicago." }],
  "06-21": [{ year: "1633", description: "Galileo Galilei is forced to recant his support for heliocentrism." }],
  "07-20": [{ year: "1969", description: "Apollo 11 lands the first humans on the Moon." }],
  "08-15": [{ year: "1947", description: "India gains independence from British rule." }],
  "09-23": [{ year: "1846", description: "Neptune is discovered by Johann Galle and Heinrich d'Arrest." }],
  "10-24": [{ year: "1929", description: "Black Thursday: the New York Stock Exchange crashes." }],
  "11-12": [{ year: "1927", description: "The first transatlantic telephone call is made from New York to London." }],
  "12-18": [{ year: "1892", description: "Tchaikovsky's The Nutcracker premieres in Saint Petersburg." }],
};

export async function GET(req: NextRequest) {
  const month = Number(req.nextUrl.searchParams.get("month"));
  const day = Number(req.nextUrl.searchParams.get("day"));
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) {
    return NextResponse.json({ error: "Invalid month or day" }, { status: 400 });
  }
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");

  try {
    const res = await fetch(`https://byabbe.se/on-this-day/${mm}/${dd}/events.json`, {
      next: { revalidate },
      signal: AbortSignal.timeout(6000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    const data = (await res.json()) as { events?: HistoryEvent[] };
    const events = Array.isArray(data.events) ? data.events.filter((e) => e && e.description).map((e) => ({ year: String(e.year), description: String(e.description) })) : [];
    if (events.length === 0) throw new Error("No events");
    return NextResponse.json({ month, day, events }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch {
    return NextResponse.json({ month, day, events: FALLBACK[`${mm}-${dd}`] ?? [], fallback: true });
  }
}
