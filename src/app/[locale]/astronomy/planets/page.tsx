import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const config: InfoPageConfig = {
  path: "/astronomy/planets",
  title: "Planets of the Solar System",
  description: "Explore the eight planets of our solar system: their order from the Sun, sizes, day lengths, years, and key facts.",
  intro: "The solar system has eight planets orbiting the Sun. They range from small, rocky worlds close to the Sun to giant gas and ice planets far beyond the asteroid belt.",
  crumbs: [{ label: "Astronomy", href: "/astronomy" }, { label: "Planets" }],
  sections: [
    { title: "1. Mercury", body: "Smallest planet; 88-day year, 59-day rotation. Temperatures swing from −180°C to 430°C." },
    { title: "2. Venus", body: "Similar in size to Earth but with a dense CO₂ atmosphere and surface near 465°C; rotates backwards slowly." },
    { title: "3. Earth", body: "Our home world; the only known planet with liquid surface water and life. One year = 365.25 days." },
    { title: "4. Mars", body: "The red planet; a day (sol) is about 24h 37m, a year is 687 Earth days. Home to Olympus Mons, the tallest volcano." },
    { title: "5. Jupiter", body: "Largest planet, a gas giant with a 10-hour day and a 12-year orbit. The Great Red Spot is a centuries-old storm." },
    { title: "6. Saturn", body: "Famous for its rings made of ice and rock; less dense than water. A year lasts about 29 Earth years." },
    { title: "7. Uranus", body: "An ice giant tilted on its side (98°), giving extreme seasons. A year lasts 84 Earth years." },
    { title: "8. Neptune", body: "The farthest planet, an ice giant with supersonic winds; discovered in 1846 through mathematics before being observed." },
    {
      title: "Dwarf planets and more",
      body: "Pluto, Ceres, Eris, Haumea, and Makemake are classified as dwarf planets. The asteroid belt lies between Mars and Jupiter, and the Kuiper Belt extends beyond Neptune.",
      links: [
        { label: "Tonight's sky", href: "/astronomy/night-sky" },
        { label: "Meteor showers", href: "/astronomy/meteor-showers" },
        { label: "Eclipse guide", href: "/astronomy/eclipse" },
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
