import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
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
    keywords: [t("title"), t("description")],
    openGraph: {
      title: t("title"),
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/tools"),
    robots: getRobotsForLocalePath(locale, "/tools"),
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
  const tCal = await getTranslations({ locale, namespace: "calendar" });
  const tWeather = await getTranslations({ locale, namespace: "weather" });
  const tAbbr = await getTranslations({ locale, namespace: "infoPages.timezonesAbbreviations" });
  const commonT = await getTranslations({ locale, namespace: "common" });
  const te = await getTranslations({ locale, namespace: "toolExtras" });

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
    { id: "stopwatch", title: te("stopwatchTitle"), description: te("stopwatchDesc"), icon: "⏱️", href: "/timers/stopwatch", category: commonT("nav.timers") },
    { id: "timer", title: te("timerTitle"), description: te("timerDesc"), icon: "⏳", href: "/timers/timer", category: commonT("nav.timers") },
    { id: "countdown", title: te("countdownTitle"), description: te("countdownLead"), icon: "⏰", href: "/timers/countdown", category: commonT("nav.timers") },
    { id: "date-calculator", title: tDate("dateCalculator"), description: tDate("dateCalculatorDesc"), icon: "📆", href: "/date/date-calculator", category: commonT("nav.date") },
    { id: "weekday", title: tDate("weekdayCalculator"), description: tDate("weekdayCalculatorDesc"), icon: "🗓️", href: "/date/weekday-calculator", category: commonT("nav.date") },
    { id: "week-number", title: tDate("weekNumber"), description: tDate("weekNumberDesc"), icon: "🔢", href: "/date/week-number", category: commonT("nav.date") },
    { id: "time-duration", title: tDate("timeDuration"), description: tDate("timeDurationDesc"), icon: "⏱️", href: "/date/time-duration", category: commonT("nav.date") },
    { id: "time-calculator", title: tDate("timeCalculator"), description: tDate("timeCalculatorDesc"), icon: "🕒", href: "/date/time-calculator", category: commonT("nav.date") },
    { id: "roman", title: tConv("romanNumerals"), description: tConv("romanNumeralsDesc"), icon: "🏛️", href: "/converters/roman-numerals", category: commonT("nav.converters") },
    { id: "time-difference", title: tTime("timeDifference"), description: tTime("timeDifferenceDesc"), icon: "🌍", href: "/time/time-difference", category: commonT("nav.time") },
    { id: "personal-clock", title: tTime("personalWorldClock"), description: tTime("personalWorldClockDesc"), icon: "🕐", href: "/time/personal-world-clock", category: commonT("nav.time") },
    { id: "event-announcer", title: tTime("eventAnnouncer"), description: tTime("eventAnnouncerDesc"), icon: "📣", href: "/time/event-announcer", category: commonT("nav.time") },
    { id: "tz-map", title: te("tzMapTitle"), description: te("tzMapDesc"), icon: "🗺️", href: "/timezones/map", category: commonT("nav.time") },
    { id: "tz-abbr", title: tAbbr("title"), description: tAbbr("description"), icon: "🔤", href: "/timezones/abbreviations", category: commonT("nav.time") },
    { id: "dst-changes", title: tTime("dstChanges"), description: tTime("dstChangesDesc"), icon: "🔁", href: "/time/dst-changes", category: commonT("nav.time") },
    { id: "time-changes", title: te("timeChangesTitle"), description: te("timeChangesDesc"), icon: "⏩", href: "/time/changes", category: commonT("nav.time") },
    { id: "sun-calculator", title: te("sunCalTitle"), description: te("sunCalDesc"), icon: "☀️", href: "/astronomy/sun-calculator", category: commonT("nav.astronomy") },
    { id: "moon-calculator", title: te("moonCalTitle"), description: te("moonCalDesc"), icon: "🌙", href: "/astronomy/moon-calculator", category: commonT("nav.astronomy") },
    { id: "monthly", title: tCal("monthly"), description: tCal("monthlyDesc"), icon: "📅", href: "/calendar/monthly", category: commonT("nav.calendar") },
    { id: "printable", title: tCal("printable"), description: tCal("printableDesc"), icon: "🖨️", href: "/calendar/printable", category: commonT("nav.calendar") },
    { id: "on-this-day", title: tCal("onThisDay"), description: tCal("onThisDayDesc"), icon: "📜", href: "/calendar/on-this-day", category: commonT("nav.calendar") },
    { id: "fun-holidays", title: tCal("funHolidays"), description: tCal("funHolidaysDesc"), icon: "🎊", href: "/calendar/fun-holidays", category: commonT("nav.calendar") },
    { id: "months", title: tCal("months"), description: tCal("monthsDesc"), icon: "📆", href: "/calendar/months", category: commonT("nav.calendar") },
    { id: "days", title: tCal("days"), description: tCal("daysDesc"), icon: "📖", href: "/calendar/days", category: commonT("nav.calendar") },
    { id: "seasons", title: tAstro("seasons"), description: tAstro("seasonsDesc"), icon: "🌸", href: "/astronomy/seasons", category: commonT("nav.astronomy") },
    { id: "day-night", title: tAstro("dayNightMap"), description: tAstro("dayNightMapDesc"), icon: "🌗", href: "/astronomy/day-night-map", category: commonT("nav.astronomy") },
    { id: "night-sky", title: tAstro("nightSky"), description: tAstro("nightSkyDesc"), icon: "✨", href: "/astronomy/night-sky", category: commonT("nav.astronomy") },
    { id: "meteors", title: tAstro("meteorShowers"), description: tAstro("meteorShowersDesc"), icon: "☄️", href: "/astronomy/meteor-showers", category: commonT("nav.astronomy") },
    { id: "planets", title: tAstro("planets"), description: tAstro("planetsDesc"), icon: "🪐", href: "/astronomy/planets", category: commonT("nav.astronomy") },
    { id: "forecast", title: tWeather("forecastGuide"), description: tWeather("forecastGuideDesc"), icon: "🌦️", href: "/weather/forecast", category: commonT("nav.weather") },
    { id: "widgets", title: te("widgetsTitle"), description: te("widgetsDesc"), icon: "🧩", href: "/widgets", category: commonT("nav.widgets") },
    { id: "utc", title: tTime("utcTime"), description: tTime("utcTimeDesc"), icon: "🌐", href: "/time/utc", category: commonT("nav.time") },
    { id: "doomsday", title: tDate("doomsday"), description: tDate("doomsdayDesc"), icon: "📆", href: "/date/doomsday", category: commonT("nav.date") },
    { id: "date-pattern", title: tDate("datePattern"), description: tDate("datePatternDesc"), icon: "🗓️", href: "/date/date-pattern", category: commonT("nav.date") },
    { id: "age-seconds", title: tDate("ageSeconds"), description: tDate("ageSecondsDesc"), icon: "⏳", href: "/date/age-seconds", category: commonT("nav.date") },
    { id: "themed-countdown", title: te("themedTimersTitle"), description: te("themedTimersDesc"), icon: "🎉", href: "/timers/themed", category: commonT("nav.timers") },
    { id: "moonlight", title: tAstro("moonlightMap"), description: tAstro("moonlightMapDesc"), icon: "🌕", href: "/astronomy/moonlight-map", category: commonT("nav.astronomy") },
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
