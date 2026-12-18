import { useTranslations } from "next-intl";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { ToolCard } from "@/components/shared/tool-card";
import type { ToolCardData } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "astronomy" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["astronomy", "sunrise sunset", "moon phase", "eclipse calendar", "astronomy tools"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/astronomy"),
  };
}

export default function AstronomyPage() {
  const t = useTranslations("astronomy");
  const commonT = useTranslations("common");
  const cat = commonT("nav.astronomy");
  const tools: ToolCardData[] = [
    { id: "sunrise-sunset", title: t("sunriseSunset"), description: t("sunriseSunsetDesc"), icon: "🌅", href: "/astronomy/sunrise-sunset", category: cat },
    { id: "moon-phase", title: t("moonPhase"), description: t("moonPhaseDesc"), icon: "🌙", href: "/astronomy/moon-phase", category: cat },
    { id: "moon-distance", title: "Moon Distance Calculator", description: "How far is the Moon from Earth today? Find perigee, apogee and phase.", icon: "🌝", href: "/astronomy/moon-distance", category: cat },
    { id: "eclipse", title: t("eclipse"), description: t("eclipseDesc"), icon: "🌑", href: "/astronomy/eclipse", category: cat },
    { id: "seasons", title: "Seasons Calculator", description: "Find the current season and next equinox or solstice.", icon: "🌸", href: "/astronomy/seasons", category: cat },
    { id: "day-night-map", title: "Day and Night Map", description: "How the day/night boundary moves around Earth.", icon: "🌗", href: "/astronomy/day-night-map", category: cat },
    { id: "night-sky", title: "Tonight's Sky", description: "Planets and stars visible after dark.", icon: "✨", href: "/astronomy/night-sky", category: cat },
    { id: "meteor-showers", title: "Meteor Showers", description: "Annual meteor shower calendar and peak dates.", icon: "☄️", href: "/astronomy/meteor-showers", category: cat },
    { id: "planets", title: "Planets Guide", description: "Facts about all eight planets.", icon: "🪐", href: "/astronomy/planets", category: cat },
    { id: "moonlight", title: "Moonlight World Map", description: "How the Moon lights Earth's night side.", icon: "🌕", href: "/astronomy/moonlight-map", category: cat },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.astronomy") }]} />
      <Breadcrumbs items={[{ label: commonT("nav.astronomy") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{t("description")}</p>
      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-3">{t("introTitle")}</h2>
        <p className="text-muted-foreground leading-relaxed">{t("introContent")}</p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </div>
  );
}
