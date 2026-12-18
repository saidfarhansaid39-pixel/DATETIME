import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";
import { cities } from "@/lib/data";
import InteractiveTimezoneMap, { type MapCity } from "./interactive-map";

const config: InfoPageConfig = {
  path: "/timezones/map",
  title: "World Time Zone Map",
  description: "Understand the world time zone map: how UTC offsets divide the globe, why boundaries bend, and how daylight saving changes them seasonally.",
  intro: "A time zone map shows how the world is divided into regions that share the same standard time. Boundaries rarely follow straight lines — they bend around countries, states, and islands for political and practical reasons.",
  crumbs: [{ label: "Time Zones", href: "/timezones" }, { label: "Map" }],
  sections: [
    {
      title: "How to read a time zone map",
      body: "Each band represents a UTC offset — the difference from Coordinated Universal Time. Offsets range from UTC−12 to UTC+14. The International Date Line, near 180° longitude, is where the calendar date changes.",
      bullets: [
        "Colors or bands show standard offsets, usually in whole or half hours.",
        "Some regions use 30- or 45-minute offsets, such as India (UTC+5:30) and Nepal (UTC+5:45).",
        "Daylight saving shifts many regions one hour forward during part of the year.",
        "Political decisions can change offsets and boundaries with little notice.",
      ],
    },
    {
      title: "Notable time zone features",
      bullets: [
        "The International Date Line zig-zags to keep island nations on the same day.",
        "Kiribati uses UTC+14, the furthest-forward time zone on Earth.",
        "China spans five geographic time zones but uses a single standard time (UTC+8).",
        "The Pacific/Apia time zone skipped a full day in 2011 when it crossed the Date Line.",
      ],
    },
    {
      title: "Explore by city or country",
      body: "Use the tools below to find the exact current offset and local time for any location, rather than relying on a static map.",
      links: [
        { label: "World clock", href: "/time/world-clock" },
        { label: "Personal world clock", href: "/time/personal-world-clock" },
        { label: "Time difference", href: "/time/time-difference" },
        { label: "Time zone converter", href: "/time/timezone-converter" },
        { label: "Browse all time zones", href: "/timezones" },
        { label: "Day & night map", href: "/astronomy/day-night-map" },
        { label: "New Year countdown", href: "/timers/new-year" },
      ],
    },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, config);
}

export default function Page() {
  const mapCities: MapCity[] = [...cities]
    .sort((a, b) => b.population - a.population)
    .slice(0, 90)
    .map((c) => ({ slug: c.slug, name: c.name, lat: c.lat, lng: c.lng, timezone: c.timezone, countryName: c.countryName }));
  return (
    <>
      <InteractiveTimezoneMap cities={mapCities} />
      <InfoPage config={config} />
    </>
  );
}
