import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/weather/forecast",
  title: "Weather Forecast Guide",
  description: "Understand weather forecasts: 2-week outlooks, hourly predictions, historical weather, and climate normals — and where to find them for any city.",
  intro: "Weather data answers different questions depending on the time range. Short-term forecasts are highly accurate, while longer-range outlooks and climate averages describe patterns rather than exact conditions.",
  crumbs: [{ label: "Weather", href: "/weather" }, { label: "Forecast Guide" }],
  sections: [
    {
      title: "2-week forecast",
      body: "Modern numerical weather models can give useful outlooks up to about 14 days ahead. Confidence decreases with time: the first 3–5 days are generally reliable, while days 8–14 should be treated as trends.",
    },
    {
      title: "Hour-by-hour forecast",
      body: "Hourly forecasts show temperature, precipitation probability, wind, and humidity for each hour. They are ideal for planning outdoor activities and commute times, and are most accurate within the next 24–48 hours.",
    },
    {
      title: "Past week and historical weather",
      body: "Historical weather records come from weather stations and reanalysis models. They are useful for understanding what conditions were like on a specific date, though coverage varies by region.",
    },
    {
      title: "Climate normals",
      body: "Climate normals are 30-year averages of temperature, rainfall, and other measures. They describe what is typical for a place and month, rather than what will happen on a particular day.",
      links: [
        { label: "Weather hub", href: "/weather" },
        { label: "Weather in Tokyo", href: "/weather/tokyo" },
        { label: "Weather in London", href: "/weather/london" },
        { label: "Weather in New York", href: "/weather/new-york" },
        { label: "Climate by country", href: "/countries" },
      ],
    },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, config);
}

export default function Page() {
  return <InfoPage config={config} />;
}
