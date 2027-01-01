import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { countries } from "@/lib/data";
import { getHolidaysForCountry } from "@/lib/holiday-engine";
import { JsonLd } from "@/components/shared/json-ld";
import { PrintButton } from "./print-button";

export const revalidate = 86400;

const YEARS = [2025, 2026, 2027, 2028, 2029, 2030];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDaysInMonth(year: number, month: number) {
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const startPad = new Date(Date.UTC(year, month, 1)).getUTCDay();
  return { daysInMonth, startPad };
}

export async function generateStaticParams() {
  const params: { locale: string; country: string; year: string }[] = [];
  const locales = ["en", "fr", "ar"];
  for (const locale of locales) {
    for (const country of countries) {
      for (const year of YEARS) {
        params.push({
          locale,
          country: country.code.toLowerCase(),
          year: String(year),
        });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; year: string; country: string }>;
}): Promise<Metadata> {
  const { locale, year, country: countryCode } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const country = countries.find(
    (c) => c.code.toLowerCase() === countryCode.toLowerCase()
  );
  const countryName = country?.name ?? countryCode;
  return {
    title: te("printableCalendarTitle", { year: String(year), name: countryName }),
    description: te("printableCalendarDesc", { year: String(year), name: countryName }),
    alternates: getAlternates(locale, `/calendar/${year}/${countryCode}`),
    robots: getRobotsForLocalePath(locale, `/calendar/${year}/${countryCode}`),
  };
}

export default async function PrintableCalendarPage({
  params,
}: {
  params: Promise<{ locale: string; country: string; year: string }>;
}) {
  const { locale, country: countryCode, year: yearStr } = await params;
  const year = parseInt(yearStr);
  const commonT = await getTranslations("common");
  const te = await getTranslations({ locale, namespace: "toolExtras" });

  const country = countries.find(
    (c) => c.code.toLowerCase() === countryCode.toLowerCase()
  );
  if (!country || !YEARS.includes(year)) notFound();

  const holidays = getHolidaysForCountry(country.code, year);

  const holidayMap: Record<string, { name: string; type: string }[]> = {};
  for (const h of holidays) {
    if (!holidayMap[h.date]) holidayMap[h.date] = [];
    holidayMap[h.date].push({ name: h.name, type: h.type });
  }

  const months = Array.from({ length: 12 }, (_, i) => i);

  const faqHolidays = holidays.filter((h) =>
    ["New Year's Day", "Christmas Day", "Independence Day", "Easter Monday", "Labor Day", "Thanksgiving"].includes(h.name)
  ).slice(0, 5);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqHolidays.length > 0
      ? faqHolidays.map((h) => ({
          "@type": "Question",
          name: te("faqHolidayWhenQ", { holiday: h.name, country: country.name, year }),
          acceptedAnswer: {
            "@type": "Answer",
            text: te("faqHolidayWhenA", {
              holiday: h.name,
              country: country.name,
              date: new Date(h.date + "T12:00:00").toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
            }),
          },
        }))
      : [{
          "@type": "Question",
          name: te("faqHolidayWhenQ", { holiday: "New Year's Day", country: country.name, year }),
          acceptedAnswer: {
            "@type": "Answer",
            text: te("faqHolidayWhenA", {
              holiday: "New Year's Day",
              country: country.name,
              date: new Date(`${year}-01-01T12:00:00`).toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
            }),
          },
        }],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd} />
      <Breadcrumbs
        items={[
          { label: commonT("nav.calendar"), href: "/calendar" },
          { label: String(year), href: `/calendar/${year}` },
          { label: country.name },
        ]}
        className="mb-6 print:hidden"
      />

      <div className="print:hidden flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Printable Calendar {year} - {country.name}
          </h1>
          <p className="text-muted-foreground mt-1">
            {holidays.length} holidays
          </p>
        </div>
        <PrintButton />
      </div>

      <div className="print:hidden flex flex-wrap gap-2 mb-6">
        {YEARS.map((y) => (
          <Link key={y} href={`/calendar/${y}/${countryCode}`}>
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

      <div className="print:hidden flex flex-wrap gap-2 mb-8">
        {countries.map((c) => (
          <Link key={c.code} href={`/calendar/${year}/${c.code.toLowerCase()}`}>
            <Badge
              variant={c.code === country.code ? "default" : "outline"}
              className="cursor-pointer hover:bg-accent"
            >
              {c.flag} {c.name}
            </Badge>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {months.map((monthIdx) => {
          const { daysInMonth, startPad } = getDaysInMonth(year, monthIdx);
          const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
          return (
            <Card key={monthIdx} className="break-inside-avoid">
              <CardContent className="p-4">
                <h3 className="text-base font-semibold mb-3">
                  {MONTH_NAMES[monthIdx]} {year}
                </h3>
                <div className="grid grid-cols-7 gap-0 text-center">
                  {DAY_NAMES.map((d) => (
                    <div key={d} className="text-[10px] font-medium text-muted-foreground py-1">
                      {d}
                    </div>
                  ))}
                  {Array.from({ length: startPad }).map((_, i) => (
                    <div key={`pad-${i}`} />
                  ))}
                  {days.map((day) => {
                    const dateStr = `${year}-${String(monthIdx + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const dayHolidays = holidayMap[dateStr];
                    return (
                      <div key={day} className="text-xs py-1 relative">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full hover:bg-accent">
                          {day}
                        </span>
                        {dayHolidays && (
                          <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {holidays.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-4">{te("holidayLegend")}</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {holidays.map((h) => (
              <div key={h.slug + h.date} className="flex items-center gap-3 text-sm">
                <span className="text-muted-foreground shrink-0 w-16">
                  {new Date(h.date + "T12:00:00").toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span className="font-medium">{h.name}</span>
                <Badge variant="secondary" className="text-[10px]">
                  {h.type}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @media print {
          @page { margin: 0.5cm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}
