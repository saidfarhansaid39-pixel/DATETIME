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
  const t = await getTranslations({ locale, namespace: "calendar" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["calendar", "yearly calendar", "holidays", "events", "public holidays"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/calendar"),
  };
}

export default function CalendarPage() {
  const t = useTranslations("calendar");
  const commonT = useTranslations("common");
  const currentYear = new Date().getFullYear();
  const cat = commonT("nav.calendar");
  const tools: ToolCardData[] = [
    { id: "yearly-calendar", title: t("yearlyCalendar"), description: `${t("yearlyCalendarDesc")} ${currentYear}`, icon: "📅", href: `/calendar/${currentYear}`, category: cat },
    { id: "holidays", title: t("holidays"), description: t("holidaysDesc"), icon: "🎉", href: "/holidays", category: cat },
    { id: "events", title: t("events"), description: t("eventsDesc"), icon: "📌", href: "/calendar/events", category: cat },
    { id: "monthly", title: "Monthly Calendar", description: "View any month of any year.", icon: "📅", href: "/calendar/monthly", category: cat },
    { id: "printable", title: "Printable Calendar", description: "Generate a printable month or year calendar.", icon: "🖨️", href: "/calendar/printable", category: cat },
    { id: "on-this-day", title: "On This Day", description: "Historical events for any date.", icon: "📜", href: "/calendar/on-this-day", category: cat },
    { id: "fun-holidays", title: "Fun Holidays", description: "Unusual observances from around the world.", icon: "🎊", href: "/calendar/fun-holidays", category: cat },
    { id: "months", title: "Months of the Year", description: "Month lengths and the origin of their names.", icon: "📆", href: "/calendar/months", category: cat },
    { id: "days", title: "Days of the Week", description: "Weekday names, abbreviations and origins.", icon: "📖", href: "/calendar/days", category: cat },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.calendar") }]} />
      <Breadcrumbs items={[{ label: commonT("nav.calendar") }]} className="mb-6" />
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
