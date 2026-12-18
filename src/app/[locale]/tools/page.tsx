import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { ToolsHub } from "./client-page";
import type { ToolCardData } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tools" });
  return {
    title: t("title"),
    description: t("description"),
    keywords: ["online tools", "utility tools", "time tools", "date calculators", "unit converters"],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/tools"),
  };
}

export default async function ToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tools" });
  const tTime = await getTranslations({ locale, namespace: "time" });
  const tDate = await getTranslations({ locale, namespace: "date" });
  const tConv = await getTranslations({ locale, namespace: "converters" });
  const tAstro = await getTranslations({ locale, namespace: "astronomy" });
  const tCalc = await getTranslations({ locale, namespace: "calculators" });
  const commonT = await getTranslations({ locale, namespace: "common" });

  const allTools: ToolCardData[] = [
    { id: "world-clock", title: tTime("worldClock"), description: tTime("worldClockDesc"), icon: "🕐", href: "/time/world-clock", category: commonT("nav.time") },
    { id: "timezone-converter", title: tTime("timezoneConverter"), description: tTime("timezoneConverterDesc"), icon: "🔄", href: "/time/timezone-converter", category: commonT("nav.time") },
    { id: "meeting-planner", title: tTime("meetingPlanner"), description: tTime("meetingPlannerDesc"), icon: "🤝", href: "/time/meeting-planner", category: commonT("nav.time") },
    { id: "duration-calculator", title: tDate("durationCalculator"), description: tDate("durationCalculatorDesc"), icon: "📅", href: "/date/duration-calculator", category: commonT("nav.date") },
    { id: "age-calculator", title: tDate("ageCalculator"), description: tDate("ageCalculatorDesc"), icon: "🎂", href: "/date/age-calculator", category: commonT("nav.date") },
    { id: "business-days", title: tDate("businessDays"), description: tDate("businessDaysDesc"), icon: "💼", href: "/date/business-days", category: commonT("nav.date") },
    { id: "unit-converter", title: tConv("unit"), description: tConv("unitDesc"), icon: "📐", href: "/converters/unit", category: commonT("nav.converters") },
    { id: "currency-converter", title: tConv("currency"), description: tConv("currencyDesc"), icon: "💰", href: "/converters/currency", category: commonT("nav.converters") },
    { id: "temperature", title: tConv("temperature"), description: tConv("temperatureDesc"), icon: "🌡️", href: "/converters/temperature", category: commonT("nav.converters") },
    { id: "moon-phase", title: tAstro("moonPhase"), description: tAstro("moonPhaseDesc"), icon: "🌙", href: "/astronomy/moon-phase", category: commonT("nav.astronomy") },
    { id: "sunrise-sunset", title: tAstro("sunriseSunset"), description: tAstro("sunriseSunsetDesc"), icon: "🌅", href: "/astronomy/sunrise-sunset", category: commonT("nav.astronomy") },
    { id: "loan-calc", title: tCalc("loanCalculator"), description: tCalc("loanCalculatorDesc"), icon: "🏦", href: "/calculators/finance", category: commonT("subCategories.finance") },
    { id: "bmi-calc", title: tCalc("bmiCalculator"), description: tCalc("bmiCalculatorDesc"), icon: "⚕️", href: "/calculators/health", category: commonT("subCategories.health") },
    { id: "grade-calc", title: tCalc("gradeCalculator"), description: tCalc("gradeCalculatorDesc"), icon: "🎓", href: "/calculators/education", category: commonT("subCategories.education") },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: t("title") }]} />
      <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
        {t("description")}
      </p>

      <section className="mb-10">
        <h2 className="text-xl font-semibold mb-3">{t("introTitle")}</h2>
        <p className="text-muted-foreground leading-relaxed">{t("introContent")}</p>
      </section>

      <ToolsHub tools={allTools} />
    </div>
  );
}
