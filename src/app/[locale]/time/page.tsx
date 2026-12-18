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
  const t = await getTranslations({ locale, namespace: "time" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["time tools", "world clock", "timezone converter", "meeting planner", "current time"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/time"),
  };
}

export default function TimePage() {
  const t = useTranslations("time");
  const commonT = useTranslations("common");
  const cat = commonT("nav.time");
  const tools: ToolCardData[] = [
    { id: "world-clock", title: t("worldClock"), description: t("worldClockDesc"), icon: "🕐", href: "/time/world-clock", category: cat },
    { id: "timezone-converter", title: t("timezoneConverter"), description: t("timezoneConverterDesc"), icon: "🔄", href: "/time/timezone-converter", category: cat },
    { id: "meeting-planner", title: t("meetingPlanner"), description: t("meetingPlannerDesc"), icon: "🤝", href: "/time/meeting-planner", category: cat },
    { id: "time-difference", title: "Time Difference", description: "Compare local times between any two cities.", icon: "🌍", href: "/time/time-difference", category: cat },
    { id: "personal-world-clock", title: "Personal World Clock", description: "Save your favorite cities in a personal clock.", icon: "🕐", href: "/time/personal-world-clock", category: cat },
    { id: "event-announcer", title: "Event Time Announcer", description: "Show an event time in many cities at once.", icon: "📣", href: "/time/event-announcer", category: cat },
    { id: "dst-changes", title: "DST Changes Worldwide", description: "See when clocks move forward and back.", icon: "🔁", href: "/time/dst-changes", category: cat },
    { id: "utc", title: "UTC Time", description: "Current Coordinated Universal Time and Unix timestamp.", icon: "🌐", href: "/time/utc", category: cat },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.time") }]} />
      <Breadcrumbs items={[{ label: commonT("nav.time") }]} className="mb-6" />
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
