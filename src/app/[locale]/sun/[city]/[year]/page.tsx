import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { calculateSunriseSunset, calculateTwilightTimes } from "@/lib/astronomy";
import { getCityBySlug } from "@/lib/cities-server";
import { getCityNeighborhood } from "@/lib/nearby-cities";
import { JsonLd } from "@/components/shared/json-ld";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

const YEARS = [2025, 2026, 2027, 2028, 2029, 2030];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toTimeString(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

function formatWindow(win: [number, number] | null): string {
  return win ? `${toTimeString(win[0])} – ${toTimeString(win[1])}` : "—";
}

interface DayData {
  month: number;
  day: number;
  sunrise: number;
  sunset: number;
  solarNoon: number;
  dayLength: number;
}

function generateSunData(lat: number, lng: number, year: number): DayData[] {
  const days: DayData[] = [];
  for (let month = 0; month < 12; month++) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const data = calculateSunriseSunset(lat, lng, date);
      days.push({ month, day, ...data });
    }
  }
  return days;
}

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; city: string; year: string }>;
}): Promise<Metadata> {
  const { locale, city: slug, year } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const city = getCityBySlug(slug);
  if (!city) return {};
  return {
    title: te("sunMetaTitle", { city: city.name, country: city.countryName, year: String(year) }),
    description: te("sunMetaDesc", { city: city.name, country: city.countryName, year: String(year) }),
    keywords: [
      `sunrise time ${city.name}`,
      `sunset time ${city.name}`,
      `golden hour ${city.name}`,
      `daylight hours ${city.name}`,
      "sunrise sunset times",
    ],
    alternates: getAlternates(locale, `/sun/${slug}/${year}`),
    robots: getRobotsForLocalePath(locale, `/sun/${slug}/${year}`),
  };
}

function DaylightChart({ days, ariaLabel }: { days: DayData[]; ariaLabel: string }) {
  const W = 760;
  const H = 230;
  const PAD_L = 52;
  const PAD_R = 14;
  const PAD_T = 16;
  const PAD_B = 32;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const lengths = days.map((d) => d.dayLength);
  let minD = Math.min(...lengths);
  const maxD = Math.max(...lengths);
  minD = Math.max(0, minD - 0.4);
  const range = maxD - minD || 1;

  const x = (i: number) => PAD_L + (i / (days.length - 1)) * plotW;
  const y = (dl: number) => PAD_T + plotH * (1 - (dl - minD) / range);

  let linePath = "";
  let areaPath = "";
  days.forEach((d, i) => {
    const px = x(i).toFixed(1);
    const py = y(d.dayLength).toFixed(1);
    linePath += `${i === 0 ? "M" : "L"}${px},${py} `;
    areaPath += `${i === 0 ? "M" : "L"}${px},${py} `;
  });
  areaPath += `L${x(days.length - 1).toFixed(1)},${(PAD_T + plotH).toFixed(1)} L${PAD_L},${(PAD_T + plotH).toFixed(1)} Z`;

  let longestIdx = 0;
  let shortestIdx = 0;
  lengths.forEach((dl, i) => {
    if (dl > lengths[longestIdx]) longestIdx = i;
    if (dl < lengths[shortestIdx]) shortestIdx = i;
  });

  const monthStarts: number[] = [];
  for (let m = 0; m < 12; m++) {
    const idx = days.findIndex((d) => d.month === m);
    if (idx >= 0) monthStarts.push(idx);
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={ariaLabel}>
      <line
        x1={PAD_L}
        y1={y(12)}
        x2={W - PAD_R}
        y2={y(12)}
        stroke="currentColor"
        strokeDasharray="4 4"
        className="text-border"
        strokeWidth="1"
      />
      <text x={W - PAD_R} y={y(12) - 5} textAnchor="end" fontSize="10" fill="currentColor" className="text-muted-foreground">
        12h
      </text>
      <path d={areaPath} fill="url(#sunGrad)" opacity="0.55" />
      <path d={linePath} fill="none" stroke="url(#sunStroke)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <defs>
        <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="sunStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <text key={t} x={PAD_L - 8} y={y(minD + t * range) + 3} textAnchor="end" fontSize="10" fill="currentColor" className="text-muted-foreground">
          {formatDuration(minD + t * range).replace(" ", "")}
        </text>
      ))}
      {monthStarts.map((start, m) => (
        <g key={m}>
          <line x1={x(start)} y1={PAD_T} x2={x(start)} y2={PAD_T + plotH} stroke="currentColor" className="text-border" strokeWidth="0.5" />
          <text x={(x(start) + (m < 11 ? x(monthStarts[m + 1]) : W - PAD_R)) / 2} y={H - 10} textAnchor="middle" fontSize="9" fill="currentColor" className="text-muted-foreground">
            {MONTH_NAMES[m].slice(0, 3)}
          </text>
        </g>
      ))}
      <circle cx={x(longestIdx)} cy={y(lengths[longestIdx])} r="4" fill="#f59e0b" stroke="white" strokeWidth="1.5" />
      <circle cx={x(shortestIdx)} cy={y(lengths[shortestIdx])} r="4" fill="#3b82f6" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}

export default async function SunCityYearPage({
  params,
}: {
  params: Promise<{ locale: string; city: string; year: string }>;
}) {
  const { locale, city: slug, year: yearStr } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const year = parseInt(yearStr);
  const city = getCityBySlug(slug);
  if (!city || !YEARS.includes(year)) notFound();

  const commonT = await getTranslations("common");
  const days = generateSunData(city.lat, city.lng, year);

  const byMonth: DayData[][] = Array.from({ length: 12 }, () => []);
  let longestDay = days[0];
  let shortestDay = days[0];
  let totalDayLength = 0;
  for (const d of days) {
    byMonth[d.month].push(d);
    if (d.dayLength > longestDay.dayLength) longestDay = d;
    if (d.dayLength < shortestDay.dayLength) shortestDay = d;
    totalDayLength += d.dayLength;
  }
  const avgDayLength = totalDayLength / days.length;

  // Solstices & equinoxes detected from the daily data
  let marchEquinox: DayData | null = null;
  let septemberEquinox: DayData | null = null;
  for (let i = 1; i < days.length; i++) {
    if (!marchEquinox && days[i - 1].dayLength < 12 && days[i].dayLength >= 12) marchEquinox = days[i];
    if (days[i - 1].dayLength >= 12 && days[i].dayLength < 12) septemberEquinox = days[i];
  }

  // Today panel (refreshed daily via revalidate)
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  const todaySolar = calculateSunriseSunset(city.lat, city.lng, today);
  const yesterdaySolar = calculateSunriseSunset(city.lat, city.lng, yesterday);
  const todayTwilight = calculateTwilightTimes(city.lat, city.lng, today);
  const deltaMinutes = Math.round((todaySolar.dayLength - yesterdaySolar.dayLength) * 60);
  const todayLabel = `${MONTH_NAMES[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;

  const monthlySummary = byMonth.map((monthDays, mi) => {
    const avg = (fn: (d: DayData) => number) => monthDays.reduce((s, d) => s + fn(d), 0) / monthDays.length;
    return { month: mi, sunrise: avg((d) => d.sunrise), sunset: avg((d) => d.sunset), dayLength: avg((d) => d.dayLength) };
  });

  const neighborhood = getCityNeighborhood(slug);
  const relatedSlugs: string[] = [];
  for (const n of [...neighborhood.sameCountry, ...neighborhood.nearby]) {
    if (!relatedSlugs.includes(n.slug) && relatedSlugs.length < 6) relatedSlugs.push(n.slug);
  }
  const relatedCities = relatedSlugs
    .map((s) => ({ slug: s, name: getCityBySlug(s)?.name ?? s }))
    .filter((c) => c.name !== city.name);

  const faqs = [
    {
      q: `What time does the sun rise in ${city.name} today?`,
      a: `Today (${todayLabel}) the sun rises in ${city.name} at approximately ${toTimeString(todaySolar.sunrise)}. Sunrise times shift by a few minutes each day — see the monthly tables below for exact times all year.`,
    },
    {
      q: `What time is sunset in ${city.name} tonight?`,
      a: `The sun sets in ${city.name} at about ${toTimeString(todaySolar.sunset)} tonight, giving ${formatDuration(todaySolar.dayLength)} of daylight. Day length is ${deltaMinutes >= 0 ? "increasing" : "decreasing"} by about ${Math.abs(deltaMinutes)} minutes per day right now.`,
    },
    {
      q: `When is golden hour in ${city.name}?`,
      a: `This evening, golden hour photography light in ${city.name} lasts from ${formatWindow(todayTwilight.golden.evening)}. The morning golden hour runs ${formatWindow(todayTwilight.golden.morning)}.`,
    },
    {
      q: `What is the longest day of the year in ${city.name}?`,
      a: `The longest day in ${city.name} in ${year} is ${MONTH_NAMES[longestDay.month]} ${longestDay.day} with ${formatDuration(longestDay.dayLength)} of daylight (summer solstice).`,
    },
    {
      q: `How many hours of daylight does ${city.name} get?`,
      a: `${city.name} averages ${formatDuration(avgDayLength)} of daylight per day across the whole year, ranging from ${formatDuration(shortestDay.dayLength)} on ${MONTH_NAMES[shortestDay.month]} ${shortestDay.day} to ${formatDuration(longestDay.dayLength)} on ${MONTH_NAMES[longestDay.month]} ${longestDay.day}.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const twilightRows: Array<{ label: string; morning: number | null; evening: number | null }> = [
    { label: "Astronomical twilight", morning: todayTwilight.dawn.astronomical, evening: todayTwilight.dusk.astronomical },
    { label: "Nautical twilight", morning: todayTwilight.dawn.nautical, evening: todayTwilight.dusk.nautical },
    { label: "Civil twilight", morning: todayTwilight.dawn.civil, evening: todayTwilight.dusk.civil },
    { label: "Sunrise / Sunset", morning: todaySolar.sunrise, evening: todaySolar.sunset },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs
        items={[
          { label: commonT("nav.astronomy"), href: "/astronomy" },
          { label: "Sunrise & Sunset", href: "/astronomy/sunrise-sunset" },
          { label: `${city.name} ${year}` },
        ]}
        className="mb-6"
      />

      <div className="flex items-center gap-4 mb-8">
        <span className="text-4xl">🌅</span>
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold">
            Sunrise &amp; Sunset Times in {city.name}
          </h1>
          <p className="text-muted-foreground mt-1">
            {city.name}, {city.countryName} &middot; {year} &middot; {days.length} days of data
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {YEARS.map((y) => (
          <Link key={y} href={`/sun/${slug}/${y}`}>
            <span
              className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                y === year
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {y}
            </span>
          </Link>
        ))}
      </div>

      {/* Today at a glance */}
      <Card className="mb-8 border-primary/20 bg-primary/[0.03]">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{te("todayInCity", { name: city.name })}</h2>
            <span className="text-sm text-muted-foreground">{todayLabel}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
            <div>
              <p className="text-xs text-muted-foreground mb-1">🌅 Sunrise</p>
              <p className="font-bold">{toTimeString(todaySolar.sunrise)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">🌇 Sunset</p>
              <p className="font-bold">{toTimeString(todaySolar.sunset)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">☀️ Solar Noon</p>
              <p className="font-bold">{toTimeString(todaySolar.solarNoon)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">⏳ Day Length</p>
              <p className="font-bold">
                {formatDuration(todaySolar.dayLength)}
                <span className={`block text-[11px] font-medium ${deltaMinutes >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {deltaMinutes >= 0 ? "+" : ""}{deltaMinutes}m vs yesterday
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">✨ Golden Hour</p>
              <p className="font-bold text-sm pt-0.5">{formatWindow(todayTwilight.golden.evening)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">🔵 Blue Hour</p>
              <p className="font-bold text-sm pt-0.5">{formatWindow(todayTwilight.blue.evening)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Twilight schedule */}
      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-1">Today&rsquo;s Twilight Schedule in {city.name}</h2>
          <p className="text-sm text-muted-foreground mb-4">
            From first light to total darkness — civil, nautical, and astronomical twilight boundaries.
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{te("phase")}</TableHead>
                <TableHead>{te("morningBegins")}</TableHead>
                <TableHead>{te("eveningEnds")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {twilightRows.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  <TableCell>{row.morning !== null ? toTimeString(row.morning) : "—"}</TableCell>
                  <TableCell>{row.evening !== null ? toTimeString(row.evening) : "—"}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell className="font-medium">{te("goldenHour")}</TableCell>
                <TableCell>{formatWindow(todayTwilight.golden.morning)}</TableCell>
                <TableCell>{formatWindow(todayTwilight.golden.evening)}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">{te("blueHour")}</TableCell>
                <TableCell>{formatWindow(todayTwilight.blue.morning)}</TableCell>
                <TableCell>{formatWindow(todayTwilight.blue.evening)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Daylight chart */}
      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-1">{te("daylightDurationThroughout", { name: city.name, year: String(year) })}</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Hours of daylight for every day of the year. Orange marker = longest day, blue marker = shortest.
          </p>
          <DaylightChart days={days} ariaLabel={te("daylightDurationThroughoutYear")} />
        </CardContent>
      </Card>

      {/* Extremes */}
      <div className="grid sm:grid-cols-3 gap-4 mb-4">
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">☀️ Longest Day (Summer Solstice)</p>
            <p className="text-lg font-bold">{formatDuration(longestDay.dayLength)}</p>
            <p className="text-xs text-muted-foreground">
              {MONTH_NAMES[longestDay.month]} {longestDay.day}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">🌙 Shortest Day (Winter Solstice)</p>
            <p className="text-lg font-bold">{formatDuration(shortestDay.dayLength)}</p>
            <p className="text-xs text-muted-foreground">
              {MONTH_NAMES[shortestDay.month]} {shortestDay.day}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">{te("avgDayLength")}</p>
            <p className="text-lg font-bold">{formatDuration(avgDayLength)}</p>
            <p className="text-xs text-muted-foreground">over {days.length} days</p>
          </CardContent>
        </Card>
      </div>

      {/* Equinoxes */}
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">🌱 March Equinox</p>
            <p className="text-lg font-bold">
              {marchEquinox ? `${MONTH_NAMES[marchEquinox.month]} ${marchEquinox.day}` : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              {marchEquinox ? `${formatDuration(marchEquinox.dayLength)} of daylight — nearly equal day and night` : "no equal-day crossing"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground mb-1">🍂 September Equinox</p>
            <p className="text-lg font-bold">
              {septemberEquinox ? `${MONTH_NAMES[septemberEquinox.month]} ${septemberEquinox.day}` : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              {septemberEquinox ? `${formatDuration(septemberEquinox.dayLength)} of daylight — nearly equal day and night` : "no equal-day crossing"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly summary */}
      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{te("monthlySunSummary", { name: city.name, year: String(year) })}</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{te("month")}</TableHead>
                <TableHead>{te("avgSunrise")}</TableHead>
                <TableHead>{te("avgSunset")}</TableHead>
                <TableHead>{te("avgDayLength")}</TableHead>
                <TableHead>{te("change")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlySummary.map((m, i) => {
                const deltaMin = i > 0 ? Math.round((m.dayLength - monthlySummary[i - 1].dayLength) * 60) : null;
                return (
                  <TableRow key={m.month}>
                    <TableCell className="font-medium">{MONTH_NAMES[m.month]}</TableCell>
                    <TableCell>{toTimeString(m.sunrise)}</TableCell>
                    <TableCell>{toTimeString(m.sunset)}</TableCell>
                    <TableCell>{formatDuration(m.dayLength)}</TableCell>
                    <TableCell>
                      {deltaMin === null ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <span className={deltaMin >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}>
                          {deltaMin >= 0 ? "+" : ""}
                          {deltaMin} min
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detailed tables */}
      <h2 className="text-xl font-semibold mb-3">{te("fullSunCalendar", { name: city.name, year: String(year) })}</h2>
      <Accordion type="multiple" className="w-full space-y-2 mb-10">
        {byMonth.map((monthDays, mi) => (
          <AccordionItem key={mi} value={`month-${mi}`} className="border rounded-xl px-0">
            <AccordionTrigger className="px-4 text-lg font-semibold">
              {MONTH_NAMES[mi]} {year}
            </AccordionTrigger>
            <AccordionContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{te("date")}</TableHead>
                    <TableHead>{te("sunrise")}</TableHead>
                    <TableHead>{te("sunset")}</TableHead>
                    <TableHead>{te("dayLength")}</TableHead>
                    <TableHead>{te("solarNoon")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthDays.map((d) => (
                    <TableRow key={d.day}>
                      <TableCell className="font-medium">
                        {MONTH_NAMES[mi].substring(0, 3)} {d.day}
                      </TableCell>
                      <TableCell>{toTimeString(d.sunrise)}</TableCell>
                      <TableCell>{toTimeString(d.sunset)}</TableCell>
                      <TableCell>{formatDuration(d.dayLength)}</TableCell>
                      <TableCell>{toTimeString(d.solarNoon)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* FAQ */}
      <h2 className="text-xl font-semibold mb-3">{te("faq")}</h2>
      <Accordion type="single" collapsible className="w-full space-y-2 mb-10">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`faq-${i}`} className="border rounded-xl px-0">
            <AccordionTrigger className="px-4 font-medium">{f.q}</AccordionTrigger>
            <AccordionContent className="px-4 text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Related cities */}
      <section className="mb-4">
        <h2 className="text-xl font-semibold mb-1">{te("sunriseSunsetNear", { name: city.name })}</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Sunrise and sunset times for cities near {city.name}, plus the moon calendar:
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/moon/${slug}/${year}`}>
            <span className="inline-flex items-center px-3 py-1.5 rounded-full border text-sm hover:bg-accent/60 transition-colors">
              🌙 Moon Phases in {city.name}
            </span>
          </Link>
          {relatedCities.map((c) => (
            <Link key={c.slug} href={`/sun/${c.slug}/${year}`}>
              <span className="inline-flex items-center px-3 py-1.5 rounded-full border text-sm hover:bg-accent/60 transition-colors">
                ☀️ {c.name}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
