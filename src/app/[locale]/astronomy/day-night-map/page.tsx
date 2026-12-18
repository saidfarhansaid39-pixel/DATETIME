import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";
import { cities } from "@/lib/data";
import InteractiveDayNightMap from "./interactive-map";

const config: InfoPageConfig = {
  path: "/astronomy/day-night-map",
  title: "Day and Night World Map",
  description: "Learn how the day and night world map works: the terminator line, Earth's rotation, seasons, and why daylight hours vary by latitude.",
  intro: "At any moment, roughly half of Earth is in daylight and half is in darkness. The boundary between them — the terminator — sweeps westward as the planet rotates, giving each location its sunrise and sunset.",
  crumbs: [{ label: "Astronomy", href: "/astronomy" }, { label: "Day & Night Map" }],
  sections: [
    {
      title: "The terminator line",
      body: "The terminator is the moving line separating day from night. It is not a straight line on a flat map: its curve changes with the season because Earth's axis is tilted by about 23.4°.",
      bullets: [
        "Locations east of the terminator have already seen sunrise.",
        "Locations west of it will see sunrise later.",
        "Near the poles, the terminator can remain above or below the horizon for months.",
      ],
    },
    {
      title: "Why daylight hours vary",
      body: "The equator receives about 12 hours of daylight year-round. Away from the equator, daylight ranges from long summer days to short winter days. Above the Arctic and Antarctic Circles, the Sun may not rise or set for days or months.",
    },
    {
      title: "Explore sunrise and sunset for your city",
      links: [
        { label: "Sunrise and sunset", href: "/astronomy/sunrise-sunset" },
        { label: "Sun by city and year", href: "/sun/london/2026" },
        { label: "Moon phases", href: "/astronomy/moon-phase" },
        { label: "Moon distance", href: "/astronomy/moon-distance" },
        { label: "Seasons calculator", href: "/astronomy/seasons" },
      ],
    },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, config);
}

export default function Page() {
  const mapCities = [...cities]
    .sort((a, b) => b.population - a.population)
    .slice(0, 90)
    .map((c) => ({ slug: c.slug, name: c.name, lat: c.lat, lng: c.lng, timezone: c.timezone, countryName: c.countryName }));
  return (
    <>
      <InteractiveDayNightMap cities={mapCities} />
      <InfoPage config={config} />
    </>
  );
}
