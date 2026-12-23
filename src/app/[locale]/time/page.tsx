import { useTranslations } from "next-intl";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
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
    robots: getRobotsForLocalePath(locale, "/time"),
  };
}

export default function TimePage() {
  const t = useTranslations("time");
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const cat = commonT("nav.time");
  const tools: ToolCardData[] = [
    { id: "world-clock", title: t("worldClock"), description: t("worldClockDesc"), icon: "🌍", href: "/time/world-clock", category: cat },
    { id: "timezone-converter", title: t("timezoneConverter"), description: t("timezoneConverterDesc"), icon: "🔄", href: "/time/timezone-converter", category: cat },
    { id: "meeting-planner", title: t("meetingPlanner"), description: t("meetingPlannerDesc"), icon: "📅", href: "/time/meeting-planner", category: cat },
    { id: "time-difference", title: t("timeDifference"), description: t("timeDifferenceDesc"), icon: "↔️", href: "/time/time-difference", category: cat },
    { id: "personal-world-clock", title: t("personalWorldClock"), description: t("personalWorldClockDesc"), icon: "⭐", href: "/time/personal-world-clock", category: cat },
    { id: "event-announcer", title: t("eventAnnouncer"), description: t("eventAnnouncerDesc"), icon: "📣", href: "/time/event-announcer", category: cat },
    { id: "dst-changes", title: t("dstChanges"), description: t("dstChangesDesc"), icon: "🕰️", href: "/time/dst-changes", category: cat },
    { id: "time-changes", title: te("timeChangesTitle"), description: te("timeChangesDesc"), icon: "⏩", href: "/time/changes", category: cat },
    { id: "utc", title: t("utcTime"), description: t("utcTimeDesc"), icon: "🌐", href: "/time/utc", category: cat },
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
