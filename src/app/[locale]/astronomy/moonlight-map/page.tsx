import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";
const config: InfoPageConfig = {
  path: "/astronomy/moonlight-map",
  title: "Moonlight World Map",
  description: "Learn how moonlight illuminates Earth: the illuminated fraction, moonrise and moonset, and why the Moon is visible at different times each night.",
  intro: "Just as the Sun lights half of Earth, the Moon lights part of our planet's night side. How much moonlight you see depends on the Moon's phase, its position above the horizon, and your location.",
  crumbs: [{ label: "Astronomy", href: "/astronomy" }, { label: "Moonlight Map" }],
  sections: [
    { title: "The illuminated fraction", body: "The Moon's phase describes how much of its sunlit half we can see from Earth: 0% at new Moon, 50% at first and last quarter, and 100% at full Moon. A waxing Moon is visible in the evening; a waning Moon rises later and is best seen before dawn." },
    { title: "Moonrise and moonset", bullets: ["New Moon rises around sunrise and sets around sunset, so it is usually invisible.", "First quarter rises around noon and sets around midnight.", "Full Moon rises around sunset and sets around sunrise.", "Last quarter rises around midnight and sets around noon."] },
    { title: "Finding moonlight for your location", body: "Use the moon phase and yearly moon tables to see the illuminated fraction and moonrise times for a specific city and date.", links: [{ label: "Moon phase", href: "/astronomy/moon-phase" }, { label: "Moon by city and year", href: "/moon/london/2026" }, { label: "Day and night map", href: "/astronomy/day-night-map" }, { label: "Tonight's sky", href: "/astronomy/night-sky" }] },
  ],
};
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> { const { locale } = await params; return infoMetadata(locale, config); }
export default function Page() { return <InfoPage config={config} />; }
