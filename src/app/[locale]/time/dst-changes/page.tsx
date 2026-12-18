import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/time/dst-changes",
  title: "Daylight Saving Time Changes Worldwide",
  description: "Track daylight saving time changes worldwide: when clocks move forward or back, which countries observe DST, and how offsets change.",
  intro: "Daylight saving time (DST) is the practice of moving clocks forward during warmer months to make better use of evening daylight. Roughly 70 countries observe it, and the rules differ from region to region.",
  crumbs: [{ label: "Time", href: "/time" }, { label: "DST Changes" }],
  sections: [
    {
      title: "When clocks change",
      bullets: [
        "Northern Hemisphere: clocks usually move forward in March and back in October or November.",
        "Southern Hemisphere: clocks usually move forward in September or October and back in March or April.",
        "In the EU and UK, changes happen on the last Sunday of March and October.",
        "In the United States, DST begins on the second Sunday of March and ends on the first Sunday of November.",
      ],
    },
    {
      title: "Regions that do not observe DST",
      body: "Many countries near the equator have little seasonal variation in daylight and do not use DST. This includes most of Africa, India, China, Japan, and much of South America. Some regions abolished DST permanently in recent years, including Russia (2014) and Turkey (2016).",
    },
    {
      title: "How DST affects local time",
      body: "When DST starts, clocks jump forward one hour — typically 02:00 becomes 03:00 — so the day is 23 hours long. When it ends, clocks fall back one hour, making the day 25 hours long. During these transitions, some local times occur twice or not at all.",
      links: [
        { label: "DST guide", href: "/guides/dst" },
        { label: "Time zone converter", href: "/time/timezone-converter" },
        { label: "Time difference", href: "/time/time-difference" },
        { label: "Browse time zones", href: "/timezones" },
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
