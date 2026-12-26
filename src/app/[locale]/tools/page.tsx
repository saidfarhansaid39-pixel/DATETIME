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
    keywords: ["online tools", "utility tools", "time tools", "date calculators", "unit converters"],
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
    { id: "stopwatch", title: "Stopwatch", description: "Measure elapsed time with laps.", icon: "⏱️", href: "/timers/stopwatch", category: "Timers" },
    { id: "timer", title: "Online Timer", description: "Set a countdown timer with an alarm.", icon: "⏳", href: "/timers/timer", category: "Timers" },
    { id: "countdown", title: "Countdown to Any Date", description: "Count down to any future date and time.", icon: "⏰", href: "/timers/countdown", category: "Timers" },
    { id: "date-calculator", title: "Date Calculator", description: "Add or subtract days, weeks, months, or years.", icon: "📆", href: "/date/date-calculator", category: commonT("nav.date") },
    { id: "weekday", title: "Weekday Calculator", description: "Find the weekday of any date.", icon: "🗓️", href: "/date/weekday-calculator", category: commonT("nav.date") },
    { id: "week-number", title: "Week Number", description: "Find the ISO week number of any date.", icon: "🔢", href: "/date/week-number", category: commonT("nav.date") },
    { id: "time-duration", title: "Time Duration", description: "Calculate the duration between two times.", icon: "⏱️", href: "/date/time-duration", category: commonT("nav.date") },
    { id: "time-calculator", title: "Time Calculator", description: "Add or subtract hours, minutes, and seconds.", icon: "🕒", href: "/date/time-calculator", category: commonT("nav.date") },
    { id: "roman", title: "Roman Numerals", description: "Convert between numbers and Roman numerals.", icon: "🏛️", href: "/converters/roman-numerals", category: commonT("nav.converters") },
    { id: "time-difference", title: "Time Difference", description: "Compare local times between two cities.", icon: "🌍", href: "/time/time-difference", category: commonT("nav.time") },
    { id: "personal-clock", title: "Personal World Clock", description: "Save your favorite cities in a personal clock.", icon: "🕐", href: "/time/personal-world-clock", category: commonT("nav.time") },
    { id: "event-announcer", title: "Event Time Announcer", description: "Show an event time in many cities at once.", icon: "📣", href: "/time/event-announcer", category: commonT("nav.time") },
    { id: "tz-map", title: "World Time Zone Map", description: "Understand UTC offsets and the date line.", icon: "🗺️", href: "/timezones/map", category: commonT("nav.time") },
    { id: "tz-abbr", title: "Time Zone Abbreviations", description: "What EST, PST, CET, UTC and others mean.", icon: "🔤", href: "/timezones/abbreviations", category: commonT("nav.time") },
    { id: "dst-changes", title: "DST Changes Worldwide", description: "When clocks move forward and back.", icon: "🔁", href: "/time/dst-changes", category: commonT("nav.time") },
    { id: "time-changes", title: te("timeChangesTitle"), description: te("timeChangesDesc"), icon: "⏩", href: "/time/changes", category: commonT("nav.time") },
    { id: "sun-calculator", title: te("sunCalTitle"), description: te("sunCalDesc"), icon: "☀️", href: "/astronomy/sun-calculator", category: commonT("nav.astronomy") },
    { id: "moon-calculator", title: te("moonCalTitle"), description: te("moonCalDesc"), icon: "🌙", href: "/astronomy/moon-calculator", category: commonT("nav.astronomy") },
    { id: "monthly", title: "Monthly Calendar", description: "View any month of any year.", icon: "📅", href: "/calendar/monthly", category: commonT("nav.calendar") },
    { id: "printable", title: "Printable Calendar", description: "Generate a printable month or year calendar.", icon: "🖨️", href: "/calendar/printable", category: commonT("nav.calendar") },
    { id: "on-this-day", title: "On This Day", description: "Historical events for any date.", icon: "📜", href: "/calendar/on-this-day", category: commonT("nav.calendar") },
    { id: "fun-holidays", title: "Fun Holidays", description: "Unusual observances from around the world.", icon: "🎊", href: "/calendar/fun-holidays", category: commonT("nav.calendar") },
    { id: "months", title: "Months of the Year", description: "Month lengths and the origin of their names.", icon: "📆", href: "/calendar/months", category: commonT("nav.calendar") },
    { id: "days", title: "Days of the Week", description: "Weekday names, abbreviations and origins.", icon: "📖", href: "/calendar/days", category: commonT("nav.calendar") },
    { id: "seasons", title: "Seasons Calculator", description: "Equinox and solstice dates for any year.", icon: "🌸", href: "/astronomy/seasons", category: commonT("nav.astronomy") },
    { id: "day-night", title: "Day and Night Map", description: "How the terminator line moves each day.", icon: "🌗", href: "/astronomy/day-night-map", category: commonT("nav.astronomy") },
    { id: "night-sky", title: "Tonight's Sky", description: "Planets and stars you can see tonight.", icon: "✨", href: "/astronomy/night-sky", category: commonT("nav.astronomy") },
    { id: "meteors", title: "Meteor Showers", description: "Annual meteor shower calendar and peaks.", icon: "☄️", href: "/astronomy/meteor-showers", category: commonT("nav.astronomy") },
    { id: "planets", title: "Planets Guide", description: "Facts about the eight planets.", icon: "🪐", href: "/astronomy/planets", category: commonT("nav.astronomy") },
    { id: "forecast", title: "Forecast Guide", description: "2-week, hourly, historical and climate data.", icon: "🌦️", href: "/weather/forecast", category: commonT("nav.weather") },
    { id: "widgets", title: "Free Widgets", description: "Embed a clock, countdown or weather widget.", icon: "🧩", href: "/widgets", category: "Widgets" },
    { id: "utc", title: "UTC Time", description: "Current Coordinated Universal Time.", icon: "🌐", href: "/time/utc", category: commonT("nav.time") },
    { id: "doomsday", title: "Doomsday Calculator", description: "Find a date's weekday with the Doomsday rule.", icon: "📆", href: "/date/doomsday", category: commonT("nav.date") },
    { id: "date-pattern", title: "Date Pattern Calculator", description: "Format a date in many common patterns.", icon: "🗓️", href: "/date/date-pattern", category: commonT("nav.date") },
    { id: "age-seconds", title: "Age in Seconds", description: "Your exact age in days, hours, minutes and seconds.", icon: "⏳", href: "/date/age-seconds", category: commonT("nav.date") },
    { id: "themed-countdown", title: "Themed Countdowns", description: "Countdowns to New Year, Christmas and more.", icon: "🎉", href: "/timers/themed", category: "Timers" },
    { id: "moonlight", title: "Moonlight World Map", description: "How moonlight illuminates Earth's night side.", icon: "🌕", href: "/astronomy/moonlight-map", category: commonT("nav.astronomy") },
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
