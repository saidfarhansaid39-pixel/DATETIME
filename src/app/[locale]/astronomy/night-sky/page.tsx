import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/astronomy/night-sky",
  title: "Tonight's Sky — Planets and Stars",
  description: "A guide to stargazing: what planets and stars are visible tonight, how to find them, and how moonlight affects visibility.",
  intro: "The night sky changes every evening as Earth orbits the Sun. Planets drift against the background stars, the Moon cycles through its phases, and different constellations come into view with the seasons.",
  crumbs: [{ label: "Astronomy", href: "/astronomy" }, { label: "Night Sky" }],
  sections: [
    {
      title: "Planets visible to the naked eye",
      bullets: [
        "Mercury and Venus appear close to the Sun, shortly after sunset or before sunrise.",
        "Mars has a distinct reddish color and can be bright for weeks at a time.",
        "Jupiter is usually the second-brightest planet after Venus and is visible for much of the year.",
        "Saturn appears as a steady yellowish point; a small telescope reveals its rings.",
      ],
    },
    {
      title: "Finding your way around the sky",
      body: "Start by locating the Big Dipper, which points to Polaris (the North Star) in the Northern Hemisphere. In the Southern Hemisphere, use the Southern Cross. From there, star charts and astronomy apps can identify what is overhead at your location and time.",
    },
    {
      title: "When to observe",
      body: "The best views come on clear, moonless nights away from city light pollution. A waning crescent Moon or new Moon provides the darkest skies, while a full Moon washes out faint stars.",
      links: [
        { label: "Moon phase", href: "/astronomy/moon-phase" },
        { label: "Day and night map", href: "/astronomy/day-night-map" },
        { label: "Meteor showers", href: "/astronomy/meteor-showers" },
        { label: "Planets guide", href: "/astronomy/planets" },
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
