import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import {
  calculateMoonPhase,
  getMajorMoonPhases,
  getNextMoonEvent,
  FULL_MOON_NAMES,
} from "@/lib/astronomy";
import { getCityBySlug } from "@/lib/cities-server";
import { getCityNeighborhood } from "@/lib/nearby-cities";
import { JsonLd } from "@/components/shared/json-ld";
import { Badge } from "@/components/ui/badge";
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

function fmtDateUTC(d: Date): string {
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function calculateMoonriseMoonset(lat: number, lng: number, date: Date): { moonrise: number | null; moonset: number | null } {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const rad = Math.PI / 180;
  const latRad = lat * rad;
  const meanAnomaly = 0.9856 * dayOfYear - 3.289;
  const moonDeclination = 23.45 * rad * Math.sin((meanAnomaly + 20) * rad);
  const hourAngle = Math.acos(-Math.tan(latRad) * Math.tan(moonDeclination));
  if (isNaN(hourAngle)) {
    return { moonrise: null, moonset: null };
  }
  const transit = 12 + (lng / 15) + (0.9856 * dayOfYear / 15);
  const moonrise = transit - (hourAngle / rad) / 15;
  const moonset = transit + (hourAngle / rad) / 15;
  return {
    moonrise: moonrise > 0 && moonrise < 24 ? moonrise : null,
    moonset: moonset > 0 && moonset < 24 ? moonset : null,
  };
}

function toTimeString(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

interface MoonDayData {
  month: number;
  day: number;
  phase: string;
  icon: string;
  illumination: number;
  moonrise: string;
  moonset: string;
}

function generateMoonData(lat: number, lng: number, year: number): MoonDayData[] {
  const days: MoonDayData[] = [];
  for (let month = 0; month < 12; month++) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const lunar = calculateMoonPhase(date);
      const moonTimes = calculateMoonriseMoonset(lat, lng, date);
      days.push({
        month,
        day,
        phase: lunar.phase,
        icon: lunar.icon,
        illumination: lunar.illumination,
        moonrise: moonTimes.moonrise !== null ? toTimeString(moonTimes.moonrise) : "\u2014",
        moonset: moonTimes.moonset !== null ? toTimeString(moonTimes.moonset) : "\u2014",
      });
    }
  }
  return days;
}

interface NamedPhase {
  date: Date;
  phase: string;
  icon: string;
  traditionalName: string | null;
  isBlueMoon: boolean;
}

function buildNamedPhases(year: number): NamedPhase[] {
  const majors = getMajorMoonPhases(year);
  const fullMoonsByMonth = new Map<number, number>();
  return majors.map((m) => {
    const monthIdx = m.date.getUTCMonth();
    let traditionalName: string | null = null;
    let isBlueMoon = false;
    if (m.phase === "Full Moon") {
      const count = (fullMoonsByMonth.get(monthIdx) ?? 0) + 1;
      fullMoonsByMonth.set(monthIdx, count);
      if (count > 1) {
        isBlueMoon = true;
        traditionalName = "Blue Moon";
      } else {
        traditionalName = FULL_MOON_NAMES[monthIdx];
      }
    }
    const icons: Record<string, string> = {
      "New Moon": "🌑",
      "First Quarter": "🌓",
      "Full Moon": "🌕",
      "Last Quarter": "🌗",
    };
    return { date: m.date, phase: m.phase, icon: icons[m.phase], traditionalName, isBlueMoon };
  });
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
    title: te("moonMetaTitle", { city: city.name, country: city.countryName, year: String(year) }),
    description: te("moonMetaDesc", { city: city.name, year: String(year) }),
    keywords: [
      `moon phase today ${city.name}`,
      `full moon ${year}`,
      `full moon calendar ${city.name}`,
      `moonrise moonset ${city.name}`,
      "lunar calendar",
    ],
    alternates: getAlternates(locale, `/moon/${slug}/${year}`),
    robots: getRobotsForLocalePath(locale, `/moon/${slug}/${year}`),
  };
}

export default async function MoonCityYearPage({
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
  const days = generateMoonData(city.lat, city.lng, year);
  const namedPhases = buildNamedPhases(year);

  const byMonth: MoonDayData[][] = Array.from({ length: 12 }, () => []);
  for (const d of days) {
    byMonth[d.month].push(d);
  }

  const fullMoons = namedPhases.filter((p) => p.phase === "Full Moon");
  const blueMoons = fullMoons.filter((f) => f.isBlueMoon);

  // Current phase hero
  const now = new Date();
  const current = calculateMoonPhase(now);
  const nextFull = getNextMoonEvent("Full Moon", now);
  const nextNew = getNextMoonEvent("New Moon", now);
  const daysToFull = nextFull ? Math.ceil((nextFull.date.getTime() - now.getTime()) / 86400000) : null;
  const daysToNew = nextNew ? Math.ceil((nextNew.date.getTime() - now.getTime()) / 86400000) : null;

  // Nearby cities for internal links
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
      q: `What is the moon phase tonight in ${city.name}?`,
      a: `Right now the moon is a ${current.phase.toLowerCase()} (${current.icon}) at roughly ${current.illumination}% illumination, about ${current.age} days into the lunar cycle.`,
    },
    {
      q: `When is the next full moon in ${city.name}?`,
      a: nextFull
        ? `The next full moon rises over ${city.name} on ${fmtDateUTC(nextFull.date)} — that is the ${FULL_MOON_NAMES[nextFull.date.getUTCMonth()]}${daysToFull !== null ? `, in ${daysToFull} day${daysToFull === 1 ? "" : "s"}` : ""}.`
        : "",
    },
    {
      q: `When is the next new moon?`,
      a: nextNew
        ? `The next new moon occurs on ${fmtDateUTC(nextNew.date)}${daysToNew !== null ? `, in ${daysToNew} day${daysToNew === 1 ? "" : "s"}` : ""}. Dark skies make it the best time for stargazing in ${city.name}.`
        : "",
    },
    {
      q: `How many full moons are there in ${year}?`,
      a: `There are ${fullMoons.length} full moons in ${year}${blueMoons.length > 0 ? `, including ${blueMoons.length === 1 ? "a" : `${blueMoons.length}`} rare blue moon${blueMoons.length === 1 ? "" : "s"} on ${blueMoons.map((b) => fmtDateUTC(b.date)).join(" and ")}` : ""}.`,
    },
    {
      q: `What are the full moons called in ${year}?`,
      a: `Following North American tradition, the ${year} full moons are named: ${MONTH_NAMES.map((mn, i) => `${mn}: ${FULL_MOON_NAMES[i]}`).join("; ")}.`,
    },
  ].filter((f) => f.a);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs
        items={[
          { label: commonT("nav.astronomy"), href: "/astronomy" },
          { label: "Moon Phase", href: "/astronomy/moon-phase" },
          { label: `${city.name} ${year}` },
        ]}
        className="mb-6"
      />

      <div className="flex items-center gap-4 mb-8">
        <span className="text-4xl">🌙</span>
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold">
            Moon Phases &amp; Full Moon Calendar for {city.name}
          </h1>
          <p className="text-muted-foreground mt-1">
            {city.name}, {city.countryName} &middot; {year} &middot; {fullMoons.length} full moons
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {YEARS.map((y) => (
          <Link key={y} href={`/moon/${slug}/${y}`}>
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

      {/* Tonight's moon */}
      <Card className="mb-8 border-primary/20 bg-primary/[0.03]">
        <CardContent className="p-4 sm:p-6">
          <div className="grid sm:grid-cols-[auto_1fr_auto] items-center gap-6">
            <span className="text-7xl leading-none" aria-hidden>{current.icon}</span>
            <div>
              <h2 className="text-lg font-semibold">Tonight&rsquo;s Moon Over {city.name}</h2>
              <p className="text-muted-foreground text-sm mt-1">
                {current.phase} &middot; day {current.age} of the 29.5-day lunar cycle
              </p>
              <div className="mt-3 max-w-xs">
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-slate-400 to-amber-300" style={{ width: `${current.illumination}%` }} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{current.illumination}% illuminated</p>
              </div>
            </div>
            <div className="flex sm:flex-col gap-4 sm:text-end">
              {nextFull && (
                <div>
                  <p className="text-xs text-muted-foreground">{te("nextFullMoon")} ??</p>
                  <p className="font-bold">{fmtDateUTC(nextFull.date)}</p>
                  {daysToFull !== null && (
                    <p className="text-xs text-muted-foreground">in {daysToFull} day{daysToFull === 1 ? "" : "s"}</p>
                  )}
                </div>
              )}
              {nextNew && (
                <div>
                  <p className="text-xs text-muted-foreground">{te("nextNewMoon")} ??</p>
                  <p className="font-bold">{fmtDateUTC(nextNew.date)}</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Major phases timeline */}
      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-1">{te("allMajorMoonPhases", { year: String(year) })}</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Exact dates for every new moon, first quarter, full moon, and last quarter — with traditional full moon names.
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{te("date")}</TableHead>
                <TableHead>{te("phase")}</TableHead>
                <TableHead>{te("name")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {namedPhases.map((p, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium whitespace-nowrap">{fmtDateUTC(p.date)}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <span aria-hidden>{p.icon}</span>
                      <span>{p.phase}</span>
                    </span>
                  </TableCell>
                  <TableCell>
                    {p.traditionalName ? (
                      <Badge variant={p.isBlueMoon ? "default" : "secondary"} className="text-xs">
                        {p.traditionalName}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Visual monthly strips */}
      <Card className="mb-8">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-1">Month-by-Month Lunar Cycle in {city.name} ({year})</h2>
          <p className="text-sm text-muted-foreground mb-4">{te("moonAppearanceNote")}</p>
          <div className="space-y-3">
            {byMonth.map((monthDays, mi) => (
              <div key={mi} className="flex items-start gap-3">
                <span className="w-8 shrink-0 text-xs font-medium text-muted-foreground pt-1">
                  {MONTH_NAMES[mi].slice(0, 3)}
                </span>
                <div className="flex flex-wrap gap-0.5">
                  {monthDays.map((d) => (
                    <span
                      key={d.day}
                      title={`${MONTH_NAMES[mi]} ${d.day}: ${d.phase}, ${d.illumination}% lit`}
                      className="text-base leading-none cursor-default"
                    >
                      {d.icon}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detailed tables */}
      <h2 className="text-xl font-semibold mb-3">{te("dailyMoonData", { name: city.name, year: String(year) })}</h2>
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
                    <TableHead>{te("moonPhase")}</TableHead>
                    <TableHead>{te("illumination")}</TableHead>
                    <TableHead>{te("moonrise")}</TableHead>
                    <TableHead>{te("moonset")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthDays.map((d) => (
                    <TableRow key={d.day}>
                      <TableCell className="font-medium">
                        {MONTH_NAMES[mi].substring(0, 3)} {d.day}
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <span>{d.icon}</span>
                          <span>{d.phase}</span>
                        </span>
                      </TableCell>
                      <TableCell>{d.illumination}%</TableCell>
                      <TableCell>{d.moonrise}</TableCell>
                      <TableCell>{d.moonset}</TableCell>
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
        <h2 className="text-xl font-semibold mb-1">{te("moonPhasesNear", { name: city.name })}</h2>
        <p className="text-sm text-muted-foreground mb-4">
          The lunar calendar is similar across the region — see also sunrise times nearby:
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/sun/${slug}/${year}`}>
            <span className="inline-flex items-center px-3 py-1.5 rounded-full border text-sm hover:bg-accent/60 transition-colors">
              ☀️ Sunrise &amp; Sunset in {city.name}
            </span>
          </Link>
          {relatedCities.map((c) => (
            <Link key={c.slug} href={`/moon/${c.slug}/${year}`}>
              <span className="inline-flex items-center px-3 py-1.5 rounded-full border text-sm hover:bg-accent/60 transition-colors">
                🌙 {c.name}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
