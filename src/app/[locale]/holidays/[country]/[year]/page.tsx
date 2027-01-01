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

const YEARS = [2026, 2027, 2028, 2029, 2030];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const revalidate = 2592000;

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
  params: Promise<{ locale: string; country: string; year: string }>;
}): Promise<Metadata> {
  const { locale, country: countryCode, year } = await params;
  const country = countries.find(
    (c) => c.code.toLowerCase() === countryCode.toLowerCase()
  );
  const holidays = country
    ? getHolidaysForCountry(country.code, parseInt(year))
    : [];
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const cname = country?.name ?? countryCode;
  return {
    title: te("publicHolidaysInYear", { name: cname, year: String(year) }),
    description: te("publicHolidaysInYearDesc", { count: String(holidays.length), name: cname, year: String(year) }),
    alternates: getAlternates(locale, `/holidays/${countryCode}/${year}`),
    robots: getRobotsForLocalePath(locale, `/holidays/${countryCode}/${year}`),
  };
}

export default async function CountryYearPage({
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

  const byMonth: Record<string, typeof holidays> = {};
  for (const h of holidays) {
    const month = h.date.substring(0, 7);
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(h);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: te("publicHolidaysInYear", { name: country.name, year }),
    itemListElement: holidays.map((h, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Event",
        name: h.name,
        startDate: h.date,
        location: {
          "@type": "Place",
          name: country.name,
        },
      },
    })),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd} />
      <Breadcrumbs
        items={[
          { label: commonT("nav.holidays"), href: "/holidays" },
          { label: country.name, href: `/holidays/${country.code.toLowerCase()}` },
          { label: String(year) },
        ]}
        className="mb-6"
      />

      <div className="flex items-center gap-4 mb-8">
        <span className="text-4xl">{country.flag}</span>
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold">
            {te("publicHolidaysInYear", { name: country.name, year })}
          </h1>
          <p className="text-muted-foreground mt-1">
            {holidays.length} holidays in {year}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {YEARS.map((y) => (
          <Link key={y} href={`/holidays/${country.code.toLowerCase()}/${y}`}>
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

      {Object.entries(byMonth).map(([month, monthHolidays]) => {
        const m = parseInt(month.substring(5)) - 1;
        return (
          <div key={month} className="mb-8">
            <h2 className="text-xl font-semibold mb-4 capitalize">
              {MONTH_NAMES[m]} {year}
            </h2>
            <div className="space-y-2">
              {monthHolidays.map((h) => (
                <Link key={h.slug + h.date} href={`/holiday/${h.slug}`}>
                  <Card className="hover:border-primary/20 hover:shadow-lg transition-all cursor-pointer">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-muted-foreground w-10">
                          {new Date(h.date + "T12:00:00").getDate()}
                        </span>
                        <span className="font-medium">{h.name}</span>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {h.type}
                      </Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
