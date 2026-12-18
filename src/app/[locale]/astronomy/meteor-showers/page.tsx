import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/astronomy/meteor-showers",
  title: "Meteor Showers Calendar",
  description: "A yearly calendar of major meteor showers, their peak dates, parent comets, and how many meteors per hour you can expect.",
  intro: "Meteor showers occur when Earth passes through debris left by comets or asteroids. They recur at the same time each year, and each has a radiant — the point in the sky from which the meteors appear to originate.",
  crumbs: [{ label: "Astronomy", href: "/astronomy" }, { label: "Meteor Showers" }],
  sections: [
    {
      title: "Major annual meteor showers",
      bullets: [
        "Quadrantids — peak around 3–4 January, up to 80–100 meteors/hour.",
        "Perseids — peak around 12–13 August, up to 60–100 meteors/hour; debris from Comet Swift–Tuttle.",
        "Orionids — peak around 21–22 October, about 20 meteors/hour; debris from Halley's Comet.",
        "Leonids — peak around 17–18 November, variable rates; debris from Comet Tempel–Tuttle.",
        "Geminids — peak around 13–14 December, up to 120 meteors/hour; one of the most reliable showers.",
      ],
    },
    {
      title: "How to watch a meteor shower",
      body: "Find a dark location away from city lights, allow at least 20 minutes for your eyes to adapt, and look toward the radiant's constellation. The best viewing is usually in the hours after midnight, when your side of Earth faces into the debris stream.",
    },
    {
      title: "More astronomy resources",
      links: [
        { label: "Tonight's sky", href: "/astronomy/night-sky" },
        { label: "Moon phase", href: "/astronomy/moon-phase" },
        { label: "Eclipse guide", href: "/astronomy/eclipse" },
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
  return <InfoPage config={config} />;
}
