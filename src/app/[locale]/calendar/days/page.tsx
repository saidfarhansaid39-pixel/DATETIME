import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/calendar/days",
  title: "Days of the Week",
  description: "A reference for the seven days of the week, their origins, and common abbreviations in English and other languages.",
  intro: "The seven-day week has been used for thousands of years. In the Gregorian calendar, the week runs from Sunday to Saturday in some countries and Monday to Sunday in others.",
  crumbs: [{ label: "Calendar", href: "/calendar" }, { label: "Days" }],
  sections: [
    { title: "Sunday", body: "Named after the Sun. In ISO 8601, Sunday is the seventh and final day of the week (abbreviation: Sun)." },
    { title: "Monday", body: "Named after the Moon. ISO 8601 treats Monday as the first day of the week (abbreviation: Mon)." },
    { title: "Tuesday", body: "Named after the Norse god Týr (abbreviation: Tue)." },
    { title: "Wednesday", body: "Named after Woden/Odin (abbreviation: Wed)." },
    { title: "Thursday", body: "Named after Thor, the thunder god (abbreviation: Thu)." },
    { title: "Friday", body: "Named after Frigg or Freya (abbreviation: Fri)." },
    { title: "Saturday", body: "Named after the Roman god Saturn (abbreviation: Sat)." },
    {
      title: "Week-based tools",
      links: [
        { label: "Weekday calculator", href: "/date/weekday-calculator" },
        { label: "Week number calculator", href: "/date/week-number" },
        { label: "Business days calculator", href: "/date/business-days" },
        { label: "Monthly calendar", href: "/calendar/monthly" },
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
