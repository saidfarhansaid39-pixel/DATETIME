import { NextRequest, NextResponse } from "next/server";
import { getHolidaysForCountry } from "@/lib/holiday-engine";
import { getHolidaysByYear } from "@/data/holidays";
import { countries } from "@/lib/data";

export const dynamic = "force-dynamic";

function toIcsDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function buildIcs(events: { date: string; name: string; description?: string }[], countryCode: string): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//datetimefrom.com//Holidays//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Holidays - " + countryCode.toUpperCase(),
  ];

  for (const ev of events) {
    const dateEnd = new Date(ev.date);
    dateEnd.setDate(dateEnd.getDate() + 1);
    const uid = `${ev.date}-${ev.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${countryCode.toLowerCase()}@datetimefrom.com.com`;
    lines.push("BEGIN:VEVENT");
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.date)}`);
    lines.push(`DTEND;VALUE=DATE:${toIcsDate(dateEnd.toISOString().split("T")[0])}`);
    lines.push(`SUMMARY:${escapeIcs(ev.name)}`);
    if (ev.description) lines.push(`DESCRIPTION:${escapeIcs(ev.description)}`);
    lines.push(`UID:${uid}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export async function GET(req: NextRequest) {
  const countryParam = req.nextUrl.searchParams.get("country");
  const yearStr = req.nextUrl.searchParams.get("year");

  if (!countryParam) {
    return NextResponse.json({ error: "Missing country param" }, { status: 400 });
  }

  const countryCode = countryParam.toUpperCase();
  const year = yearStr ? parseInt(yearStr, 10) : new Date().getFullYear();
  const country = countries.find((c) => c.code === countryCode);
  const countryName = country?.name || countryCode;

  const engineHolidays = getHolidaysForCountry(countryCode, year);
  const staticHolidays = getHolidaysByYear(year).filter((h) =>
    h.countries.some((cc) => cc.toUpperCase() === countryCode)
  );

  const seen = new Set<string>();
  const allEvents: { date: string; name: string; description?: string }[] = [];

  for (const h of engineHolidays) {
    const key = `${h.date}-${h.name}`;
    if (!seen.has(key)) {
      seen.add(key);
      allEvents.push({ date: h.date, name: h.name, description: h.description || `${h.type} holiday` });
    }
  }

  for (const h of staticHolidays) {
    const key = `${h.date}-${h.name}`;
    if (!seen.has(key)) {
      seen.add(key);
      allEvents.push({ date: h.date, name: h.name, description: h.description || `${h.type} holiday` });
    }
  }

  allEvents.sort((a, b) => a.date.localeCompare(b.date));

  const ics = buildIcs(allEvents, countryCode);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="holidays-${countryCode.toLowerCase()}-${year}.ics"`,
    },
  });
}
