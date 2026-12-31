import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getOgLocale } from "@/i18n/locale-registry";
import { SearchBar } from "@/components/shared/search-bar";
import { ToolCard } from "@/components/shared/tool-card";
import { HomeWorldClock } from "@/components/home/home-world-clock";
import { LocalInfoPanel } from "@/components/home/local-info-panel";
import { HomeMiniCalendar } from "@/components/home/home-mini-calendar";
import { Button } from "@/components/ui/button";
import { Globe2, Sun } from "lucide-react";
import { countries, cities, languages } from "@/lib/data";
import type { ToolCardData } from "@/lib/types";
import { getServerNowMs } from "@/lib/server-time";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  const description = t("metaDescription");
  const rawKeywords = t.raw("metaKeywords");
  return {
    title: t("metaTitle"),
    description,
    keywords: Array.isArray(rawKeywords) ? (rawKeywords as string[]) : [],
    openGraph: {
      title: t("metaTitle"),
      description,
      locale: getOgLocale(locale),
      type: "website",
      siteName: "TimeDate",
    },
    alternates: getAlternates(locale, ""),
    robots: getRobotsForLocalePath(locale, ""),
  };
}

async function LocalInfoSection() {
  const initialNowMs = await getServerNowMs();
  return <LocalInfoPanel initialNowMs={initialNowMs} />;
}

async function HomeWorldClockSection({ cities, label }: { cities: { name: string; slug: string; timezone: string; countryName: string }[]; label: string }) {
  const initialNowMs = await getServerNowMs();
  return <HomeWorldClock cities={cities} label={label} initialNowMs={initialNowMs} />;
}

export default function HomePage() {
  const t = useTranslations("home");
  const tTime = useTranslations("time");
  const tDate = useTranslations("date");
  const tConv = useTranslations("converters");
  const tAstro = useTranslations("astronomy");
  const tCalc = useTranslations("calculators");
  const tCal = useTranslations("calendar");
  const tWeather = useTranslations("weather");
  const tHolidays = useTranslations("holidays");
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const locale = useLocale();
  const year = new Date().getFullYear();
  const worldClockCities = ["new-york", "london", "paris", "dubai", "tokyo", "sydney"]
    .map((slug) => cities.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => ({ name: c.name, slug: c.slug, timezone: c.timezone, countryName: c.countryName }));
  const popularTools: ToolCardData[] = [
    { id: "world-clock", title: tTime("worldClock"), description: tTime("worldClockDesc"), icon: "🕐", href: "/time/world-clock", category: commonT("nav.time") },
    { id: "timezone-converter", title: tTime("timezoneConverter"), description: tTime("timezoneConverterDesc"), icon: "🔄", href: "/time/timezone-converter", category: commonT("nav.time") },
    { id: "date-duration", title: tDate("durationCalculator"), description: tDate("durationCalculatorDesc"), icon: "📅", href: "/date/duration-calculator", category: commonT("nav.date") },
    { id: "age-calculator", title: tDate("ageCalculator"), description: tDate("ageCalculatorDesc"), icon: "🎂", href: "/date/age-calculator", category: commonT("nav.date") },
    { id: "unit-converter", title: tConv("unit"), description: tConv("unitDesc"), icon: "📐", href: "/converters/unit", category: commonT("nav.converters") },
    { id: "currency-converter", title: tConv("currency"), description: tConv("currencyDesc"), icon: "💰", href: "/converters/currency", category: commonT("nav.converters") },
    { id: "moon-phase", title: tAstro("moonPhase"), description: tAstro("moonPhaseDesc"), icon: "🌙", href: "/astronomy/moon-phase", category: commonT("nav.astronomy") },
    { id: "business-days", title: tDate("businessDays"), description: tDate("businessDaysDesc"), icon: "💼", href: "/date/business-days", category: commonT("nav.date") },
    { id: "meeting-planner", title: tTime("meetingPlanner"), description: tTime("meetingPlannerDesc"), icon: "🤝", href: "/time/meeting-planner", category: commonT("nav.time") },
  ];
  const trendingCalculators: ToolCardData[] = [
    { id: "loan-calc", title: tCalc("loanCalculator"), description: tCalc("loanCalculatorDesc"), icon: "🏦", href: "/calculators/finance", category: commonT("subCategories.finance") },
    { id: "bmi-calc", title: tCalc("bmiCalculator"), description: tCalc("bmiCalculatorDesc"), icon: "⚕️", href: "/calculators/health", category: commonT("subCategories.health") },
    { id: "tip-calc", title: tCalc("tipCalculator"), description: tCalc("tipCalculatorDesc"), icon: "💵", href: "/calculators/finance", category: commonT("subCategories.finance") },
    { id: "grade-calc", title: tCalc("gradeCalculator"), description: tCalc("gradeCalculatorDesc"), icon: "🎓", href: "/calculators/education", category: commonT("subCategories.education") },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden py-10 sm:py-20 lg:py-36">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {t("heroTitle")}
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground sm:mb-10 sm:text-xl">
            {t("heroDescription")}
          </p>
          <SearchBar />
          <div className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>Popular:</span>
            {popularTools.slice(0, 5).map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                className="inline-block py-1 hover:text-foreground transition-colors underline underline-offset-4"
              >
                {tool.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <LocalInfoSection />

      <section className="py-10 sm:py-16 bg-muted/20 border-y border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HomeWorldClockSection cities={worldClockCities} label={tTime("worldClock")} />
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <Link href="/time/dst-changes" className="text-primary hover:underline underline-offset-4">{tTime("dstChanges")}</Link>
            <Link href="/time/timezone-converter" className="text-primary hover:underline underline-offset-4">{tTime("timezoneConverter")}</Link>
            <Link href="/time/meeting-planner" className="text-primary hover:underline underline-offset-4">{tTime("meetingPlanner")}</Link>
            <Link href="/time/personal-world-clock" className="text-primary hover:underline underline-offset-4">{tTime("personalWorldClock")}</Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/weather" className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-all">
              <p className="font-semibold">{commonT("nav.weather")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("exploreCities")}</p>
            </Link>
            <Link href="/astronomy" className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-all">
              <p className="font-semibold">{commonT("nav.astronomy")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tAstro("moonPhase")}</p>
            </Link>
            <Link href="/holidays" className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-all">
              <p className="font-semibold">{commonT("nav.holidays")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("exploreCountries")}</p>
            </Link>
            <Link href="/timers" className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-all">
              <p className="font-semibold">{commonT("nav.timers")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("popularTools")}</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{commonT("nav.calendar")} / {commonT("nav.weather")} / {commonT("nav.astronomy")}</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <HomeMiniCalendar
              locale={locale}
              labels={{
                fullYear: `${year} ${commonT("nav.calendar")}`,
                monthly: tCal("monthly"),
                printable: tCal("printable"),
                holidays: commonT("nav.holidays"),
              }}
            />
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-semibold mb-3">{commonT("nav.weather")}</h3>
              <div className="flex flex-col gap-2 text-sm">
                <Link href="/weather" className="text-primary hover:underline underline-offset-4">{commonT("nav.weather")}</Link>
                <Link href="/weather/forecast" className="text-muted-foreground hover:text-foreground transition-colors">{t("exploreCities")}</Link>
                <Link href="/cities" className="text-muted-foreground hover:text-foreground transition-colors">{commonT("nav.cities")}</Link>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-semibold mb-3">{commonT("nav.astronomy")}</h3>
              <div className="flex flex-col gap-2 text-sm">
                <Link href="/astronomy/sunrise-sunset" className="text-primary hover:underline underline-offset-4">{tAstro("sunriseSunset")}</Link>
                <Link href="/astronomy/moon-phase" className="text-muted-foreground hover:text-foreground transition-colors">{tAstro("moonPhase")}</Link>
                <Link href="/astronomy/eclipse" className="text-muted-foreground hover:text-foreground transition-colors">{tAstro("eclipse")}</Link>
                <Link href="/astronomy/night-sky" className="text-muted-foreground hover:text-foreground transition-colors">{tAstro("nightSky")}</Link>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-lg font-semibold mb-3">{commonT("nav.timers")}</h3>
              <div className="flex flex-col gap-2 text-sm">
                <Link href="/timers/countdown" className="text-primary hover:underline underline-offset-4">{te("countdownTitle")}</Link>
                <Link href="/timers/stopwatch" className="text-muted-foreground hover:text-foreground transition-colors">{te("stopwatchTitle")}</Link>
                <Link href="/timers/timer" className="text-muted-foreground hover:text-foreground transition-colors">{te("timerTitle")}</Link>
                <Link href="/timers/new-year" className="text-muted-foreground hover:text-foreground transition-colors">{te("newYearCountdownTitle")}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20 bg-muted/20 border-y border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{commonT("nav.astronomy")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/astronomy">{t("viewAll")}</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/astronomy/sunrise-sunset" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">☀️</p>
              <p className="font-semibold">{tAstro("sunriseSunset")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tAstro("sunriseSunsetDesc")}</p>
            </Link>
            <Link href="/astronomy/moon-phase" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🌙</p>
              <p className="font-semibold">{tAstro("moonPhase")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tAstro("moonPhaseDesc")}</p>
            </Link>
            <Link href="/astronomy/eclipse" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🌘</p>
              <p className="font-semibold">{tAstro("eclipse")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tAstro("eclipseDesc")}</p>
            </Link>
            <Link href="/astronomy/night-sky" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">✨</p>
              <p className="font-semibold">{tAstro("nightSky")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tAstro("nightSkyDesc")}</p>
            </Link>
          </div>

          <div className="mt-12 mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{commonT("nav.weather")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/weather">{t("viewAll")}</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/weather" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🌤️</p>
              <p className="font-semibold">{commonT("nav.weather")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tWeather("description")}</p>
            </Link>
            <Link href="/weather/forecast" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">📅</p>
              <p className="font-semibold">{tWeather("forecastGuide")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tWeather("forecastGuideDesc")}</p>
            </Link>
            <Link href="/cities" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🏙️</p>
              <p className="font-semibold">{commonT("nav.cities")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("exploreCities")}</p>
            </Link>
            <Link href="/holidays" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🎉</p>
              <p className="font-semibold">{commonT("nav.holidays")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("exploreCountries")}</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{t("popularTools")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/tools">{t("viewAll")}</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popularTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{t("trendingCalculators")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/calculators">{t("viewAll")}</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trendingCalculators.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{commonT("nav.calculators")} & {commonT("nav.timers")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/calculators">{t("viewAll")}</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/date/duration-calculator" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">📅</p>
              <p className="font-semibold">{tDate("durationCalculator")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tDate("durationCalculatorDesc")}</p>
            </Link>
            <Link href="/date/date-calculator" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🧮</p>
              <p className="font-semibold">{tDate("dateCalculator")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tDate("dateCalculatorDesc")}</p>
            </Link>
            <Link href="/timers/countdown" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">⏳</p>
              <p className="font-semibold">{te("countdownTitle")}</p>
              <p className="text-sm text-muted-foreground mt-1">{te("countdownLead")}</p>
            </Link>
            <Link href="/timers/stopwatch" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">⏱️</p>
              <p className="font-semibold">{te("stopwatchTitle")}</p>
              <p className="text-sm text-muted-foreground mt-1">{te("stopwatchDesc")}</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">{te("widgetsTitle")}</h2>
              <p className="text-muted-foreground max-w-2xl">{te("widgetsDesc")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/widgets">{commonT("nav.widgets")}</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/widgets/embed">{te("embedTitle")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">{t("guidesTitle")}</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl">{t("guidesDescription")}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/guides/timezones"
              className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg transition-all group"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center mb-2 rounded-lg bg-primary/10 text-primary">
                <Globe2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-semibold group-hover:text-primary transition-colors">{t("guideTimezonesTitle")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("guideTimezonesDesc")}</p>
            </Link>
            <Link
              href="/guides/dst"
              className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg transition-all group"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center mb-2 rounded-lg bg-primary/10 text-primary">
                <Sun className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-semibold group-hover:text-primary transition-colors">{t("guideDstTitle")}</p>
              <p className="text-sm text-muted-foreground mt-1">{t("guideDstDesc")}</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-8">
            <h2 className="text-xl font-bold sm:text-3xl">{te("onThisDayTitle")} / {commonT("nav.holidays")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/calendar/on-this-day">{t("viewAll")}</Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/calendar/on-this-day" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">📜</p>
              <p className="font-semibold">{te("onThisDayTitle")}</p>
              <p className="text-sm text-muted-foreground mt-1">{te("onThisDayDesc")}</p>
            </Link>
            <Link href="/holidays/today" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">📆</p>
              <p className="font-semibold">{tHolidays("title")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tHolidays("todayDesc")}</p>
            </Link>
            <Link href="/holidays/upcoming" className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 hover:shadow-lg transition-all">
              <p className="text-2xl mb-2">🗓️</p>
              <p className="font-semibold">{commonT("nav.holidays")}</p>
              <p className="text-sm text-muted-foreground mt-1">{tHolidays("upcomingDesc")}</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mb-5 text-xl font-bold sm:mb-8 sm:text-3xl">{t("exploreCountries")}</h2>
          <div className="flex flex-wrap gap-3">
            {countries.slice(0, 12).map((country) => (
              <Link
                key={country.code}
                href={`/holidays/${country.code.toLowerCase()}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm hover:border-primary/30 hover:shadow-sm transition-all"
              >
                <span className="text-lg">{country.flag}</span>
                <span className="font-medium">{country.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mb-5 text-xl font-bold sm:mb-8 sm:text-3xl">{t("exploreLanguages")}</h2>
          <div className="flex flex-wrap gap-3">
            {languages.slice(0, 12).map((lang) => (
              <Link
                key={lang.code}
                href={`/languages/${lang.code}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm hover:border-primary/30 hover:shadow-sm transition-all"
              >
                <span className="font-medium">{lang.nativeName}</span>
                <span className="text-muted-foreground">({lang.name})</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="mb-5 text-xl font-bold sm:mb-8 sm:text-3xl">{t("exploreCities")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cities.slice(0, 8).map((city, index) => (
              <Link key={`${city.slug}-${index}`} href={`/time/city/${city.slug}`}
                className="rounded-2xl border border-border bg-card p-4 hover:border-primary/20 hover:shadow-lg transition-all sm:p-5"
              >
                <p className="font-semibold group-hover:text-primary transition-colors">
                  {city.name}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {city.countryName}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  {city.timezone.replace("_", " ")}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}