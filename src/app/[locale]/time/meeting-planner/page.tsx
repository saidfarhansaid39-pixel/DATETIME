import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import { ToolContent } from "@/components/seo/tool-content";
import TimeMeetingPlannerClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });
  return {
    title: `${t("meetingPlanner")}`,
    description: "Plan meetings across different time zones. Find the best time for international conference calls.",
    keywords: ["meeting planner", "meeting time", "cross timezone meeting", "conference call planner", "world clock meeting"],
    openGraph: {
      title: `${t("meetingPlanner")}`,
      description: "Plan meetings across different time zones.",
      type: "website",
    },
    alternates: getAlternates(locale, "/time/meeting-planner"),
  };
}

export default async function MeetingPlannerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "time" });

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Meeting Planner",
    url: `https://datetimefrom.com/${locale}/time/meeting-planner`,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: "Home", href: "/" }, { label: t("title"), href: `/${locale}/time` }, { label: t("meetingPlanner") }]} />
      <JsonLd data={webAppSchema as Record<string, unknown>} />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("meetingPlanner")}</h1>
      <TimeMeetingPlannerClient />
      <ToolContent locale={locale} ns="time" toolKey="meetingPlanner" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="meeting-planner"
          currentPath={`/${locale}/time/meeting-planner`}
        />
      </div>
    </>
  );
}
