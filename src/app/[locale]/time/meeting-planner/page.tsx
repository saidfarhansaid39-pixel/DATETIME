import type { Metadata } from "next";
import { Suspense } from "react";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import TimeMeetingPlannerClient from "./client-page";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  const sp = (await searchParams) || {};
  const hasPlan = Boolean(sp.plan);
  const t = await getTranslations({ locale, namespace: "time" });
  const x = await getTranslations({ locale, namespace: "toolExtras" });
  const title = t("meetingPlanner");
  const description = x("meetingPlannerLead");
  return {
    title,
    description,
    alternates: getAlternates(locale, "/time/meeting-planner"),
    robots: hasPlan ? { index: false, follow: true } : getRobotsForLocalePath(locale, "/time/meeting-planner"),
    openGraph: { title, description, type: "website" },
  };
}

export default async function TimeMeetingPlannerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "time" });
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { label: common("nav.home"), href: "/" },
          { label: common("nav.time"), href: "/time" },
          { label: t("meetingPlanner") },
        ]}
      />
      <Suspense>
        <TimeMeetingPlannerClient />
      </Suspense>
    </>
  );
}
