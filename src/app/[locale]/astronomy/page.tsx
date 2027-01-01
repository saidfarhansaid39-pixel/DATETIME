import { useTranslations } from "next-intl";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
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
    keywords: [t("title"), t("sunriseSunset"), t("moonPhase"), t("eclipse"), t("moonDistance"), t("seasons")],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/astronomy"),
    robots: getRobotsForLocalePath(locale, "/astronomy"),
  };
}

export default function AstronomyPage() {
  const t = useTranslations("astronomy");
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const cat = commonT("nav.astronomy");
  const tools: ToolCardData[] = [
    { id: "sunrise-sunset", title: t("sunriseSunset"), description: t("sunriseSunsetDesc"), icon: "🌅", href: "/astronomy/sunrise-sunset", category: cat },
    { id: "sun-calculator", title: te("sunCalTitle"), description: te("sunCalDesc"), icon: "☀️", href: "/astronomy/sun-calculator", category: cat },
    { id: "moon-calculator", title: te("moonCalTitle"), description: te("moonCalDesc"), icon: "🌙", href: "/astronomy/moon-calculator", category: cat },
    { id: "moon-phase", title: t("moonPhase"), description: t("moonPhaseDesc"), icon: "🌙", href: "/astronomy/moon-phase", category: cat },
    { id: "moon-distance", title: t("moonDistance"), description: t("moonDistanceDesc"), icon: "🌕", href: "/astronomy/moon-distance", category: cat },
    { id: "eclipse", title: t("eclipse"), description: t("eclipseDesc"), icon: "🌑", href: "/astronomy/eclipse", category: cat },
    { id: "seasons", title: t("seasons"), description: t("seasonsDesc"), icon: "🍂", href: "/astronomy/seasons", category: cat },
    { id: "day-night-map", title: t("dayNightMap"), description: t("dayNightMapDesc"), icon: "🌓", href: "/astronomy/day-night-map", category: cat },
    { id: "night-sky", title: t("nightSky"), description: t("nightSkyDesc"), icon: "✨", href: "/astronomy/night-sky", category: cat },
    { id: "meteor-showers", title: t("meteorShowers"), description: t("meteorShowersDesc"), icon: "☄️", href: "/astronomy/meteor-showers", category: cat },
    { id: "planets", title: t("planets"), description: t("planetsDesc"), icon: "🪐", href: "/astronomy/planets", category: cat },
    { id: "moonlight", title: t("moonlightMap"), description: t("moonlightMapDesc"), icon: "🌕", href: "/astronomy/moonlight-map", category: cat },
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
