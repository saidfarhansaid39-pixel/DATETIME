import { Link } from "@/i18n/navigation";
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
  const t = await getTranslations({ locale, namespace: "date" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["date tools", "date duration calculator", "age calculator", "business days", "date difference"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/date"),
  };
}

export default function DatePage() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const cat = commonT("nav.date");
  const tools: ToolCardData[] = [
    { id: "duration-calculator", title: t("durationCalculator"), description: t("durationCalculatorDesc"), icon: "📅", href: "/date/duration-calculator", category: cat },
    { id: "age-calculator", title: t("ageCalculator"), description: t("ageCalculatorDesc"), icon: "🎂", href: "/date/age-calculator", category: cat },
    { id: "business-days", title: t("businessDays"), description: t("businessDaysDesc"), icon: "💼", href: "/date/business-days", category: cat },
    { id: "date-calculator", title: "Date Calculator", description: "Add or subtract days, weeks, months, or years.", icon: "📆", href: "/date/date-calculator", category: cat },
    { id: "weekday-calculator", title: "Weekday Calculator", description: "Find the weekday of any date.", icon: "🗓️", href: "/date/weekday-calculator", category: cat },
    { id: "week-number", title: "Week Number", description: "Find the ISO week number of any date.", icon: "🔢", href: "/date/week-number", category: cat },
    { id: "time-duration", title: "Time Duration", description: "Calculate the time between two moments.", icon: "⏱️", href: "/date/time-duration", category: cat },
    { id: "time-calculator", title: "Time Calculator", description: "Add or subtract hours, minutes, and seconds.", icon: "🕒", href: "/date/time-calculator", category: cat },
    { id: "doomsday", title: "Doomsday Calculator", description: "Find any date's weekday with the Doomsday rule.", icon: "📆", href: "/date/doomsday", category: cat },
    { id: "date-pattern", title: "Date Pattern Calculator", description: "See a date in many common formats.", icon: "🗓️", href: "/date/date-pattern", category: cat },
    { id: "age-seconds", title: "Age in Seconds", description: "Your age in days, hours, minutes and seconds.", icon: "⏳", href: "/date/age-seconds", category: cat },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.date") }]} />
      <Breadcrumbs items={[{ label: commonT("nav.date") }]} className="mb-6" />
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
