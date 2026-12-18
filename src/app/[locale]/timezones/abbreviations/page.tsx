import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/timezones/abbreviations",
  title: "Time Zone Abbreviations",
  description: "Explore common time zone abbreviations such as UTC, GMT, EST, PST, CET and IST, what they mean, and where they are used.",
  intro: "Time zone abbreviations are short codes used to identify time zones and daylight saving states. Many abbreviations are shared by multiple regions, so the UTC offset is often the most reliable identifier.",
  crumbs: [{ label: "Time Zones", href: "/timezones" }, { label: "Abbreviations" }],
  sections: [
    {
      title: "Universal and global standards",
      body: "These abbreviations are used worldwide as reference points rather than belonging to a single city or country.",
      bullets: [
        "UTC — Coordinated Universal Time, the modern global time standard.",
        "GMT — Greenwich Mean Time, the historical predecessor of UTC.",
        "UT — Universal Time, an astronomical time scale closely related to UTC.",
        "Z — 'Zulu' time, the military and aviation designation for UTC.",
      ],
    },
    {
      title: "North America",
      bullets: [
        "EST / EDT — Eastern Standard / Daylight Time (UTC−5 / UTC−4).",
        "CST / CDT — Central Standard / Daylight Time (UTC−6 / UTC−5).",
        "MST / MDT — Mountain Standard / Daylight Time (UTC−7 / UTC−6).",
        "PST / PDT — Pacific Standard / Daylight Time (UTC−8 / UTC−7).",
        "AKST / AKDT — Alaska Standard / Daylight Time (UTC−9 / UTC−8).",
        "HST — Hawaii Standard Time (UTC−10), no daylight saving.",
      ],
    },
    {
      title: "Europe, Africa and Asia",
      bullets: [
        "GMT / BST — United Kingdom (UTC+0 / UTC+1 in summer).",
        "CET / CEST — Central European Time (UTC+1 / UTC+2).",
        "EET / EEST — Eastern European Time (UTC+2 / UTC+3).",
        "MSK — Moscow Standard Time (UTC+3), no daylight saving.",
        "IST — India Standard Time (UTC+5:30).",
        "JST — Japan Standard Time (UTC+9), no daylight saving.",
        "AEST / AEDT — Australian Eastern Time (UTC+10 / UTC+11).",
      ],
    },
    {
      title: "Why abbreviations can be ambiguous",
      body: "The same abbreviation can refer to different offsets: 'IST' may mean India Standard Time, Irish Standard Time, or Israel Standard Time. 'CST' can mean Central Standard Time, China Standard Time, or Cuba Standard Time. Always confirm the city or UTC offset when precision matters.",
      links: [
        { label: "Time zone converter", href: "/time/timezone-converter" },
        { label: "Time difference", href: "/time/time-difference" },
        { label: "All time zones", href: "/timezones" },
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
