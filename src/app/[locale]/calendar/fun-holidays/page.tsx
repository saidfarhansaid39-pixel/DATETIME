import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/calendar/fun-holidays",
  title: "Fun Holidays and Observances",
  description: "Discover fun and unusual holidays and observances from around the world, from National Pizza Day to Pi Day and everything in between.",
  intro: "Beyond public holidays, communities celebrate hundreds of lighthearted observances. These fun holidays are not usually days off work, but they are a playful way to mark shared interests and quirky traditions.",
  crumbs: [{ label: "Calendar", href: "/calendar" }, { label: "Fun Holidays" }],
  sections: [
    {
      title: "Well-known fun holidays",
      bullets: [
        "14 March — Pi Day (3/14), celebrated by math enthusiasts worldwide.",
        "Friday the 13th — a day associated with superstition in many cultures.",
        "1 April — April Fools' Day, a day of practical jokes.",
        "31 October — Halloween, with roots in the Celtic festival of Samhain.",
        "Last Friday in November — Black Friday, a major shopping day in the US.",
      ],
    },
    {
      title: "Food and hobby observances",
      bullets: [
        "9 February — National Pizza Day (US).",
        "20 April — National Pineapple Upside-Down Cake Day (US).",
        "8 August — International Cat Day.",
        "23 September — Celebrate Bisexuality Day.",
        "10 December — International Human Rights Day (a formal UN observance).",
      ],
    },
    {
      title: "Explore official holidays",
      body: "For official public holidays by country and year, use the holiday tools below.",
      links: [
        { label: "Holidays hub", href: "/holidays" },
        { label: "Holidays today", href: "/holidays/today" },
        { label: "Upcoming holidays", href: "/holidays/upcoming" },
        { label: "Yearly calendar", href: "/calendar/2026" },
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
