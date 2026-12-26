import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { countries } from "@/lib/data";
import {
  getHolidayDefinitionBySlug,
  getAllDefinitions,
  getAllHolidaySlugs,
  computeHoliday,
} from "@/lib/holiday-engine";
import { JsonLd } from "@/components/shared/json-ld";
import { locales } from "@/i18n/locale-registry";

const YEARS = [2026, 2027, 2028, 2029, 2030];

export const revalidate = 2592000;
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = getAllHolidaySlugs();
  const params: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    for (const slug of slugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const hp = await getTranslations({ locale, namespace: "holidays.holidayPage" });
  const def = getHolidayDefinitionBySlug(slug);
  if (!def) notFound();

  const countryCodeList = Array.from(
    new Set(getAllDefinitions().filter((d) => d.slug === slug).map((d) => d.countryCode))
  );

  return {
    title: hp("title", { name: def.name }),
    description: hp("description", { name: def.name, count: countryCodeList.length }),
    alternates: getAlternates(locale, `/holiday/${slug}`),
    robots: getRobotsForLocalePath(locale, `/holiday/${slug}`),
  };
}

export default async function HolidayDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const commonT = await getTranslations("common");
  const hp = await getTranslations({ locale, namespace: "holidays.holidayPage" });

  const def = getHolidayDefinitionBySlug(slug);
  if (!def) notFound();

  const dates = YEARS.map((year) => computeHoliday(def, year)).filter(
    Boolean
  ) as NonNullable<ReturnType<typeof computeHoliday>>[];

  const currentYearInstance = dates.find(
    (d) => d.date.startsWith(String(new Date().getFullYear()))
  );

  const countryList = Array.from(
    new Set(getAllDefinitions().filter((d) => d.slug === slug).map((d) => d.countryCode))
  )
    .map((code) => countries.find((c) => c.code === code))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const jsonLd = currentYearInstance
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: def.name,
        description: def.description,
        startDate: currentYearInstance.date,
        location: countryList[0]
          ? {
              "@type": "Place",
              name: countryList[0].name,
            }
          : undefined,
      }
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {jsonLd && <JsonLd data={jsonLd} />}
      <Breadcrumbs
        items={[
          { label: commonT("nav.holidays"), href: "/holidays" },
          { label: def.name },
        ]}
        className="mb-6"
      />

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl sm:text-4xl font-bold">{def.name}</h1>
          <Badge variant="secondary" className="text-sm capitalize">
            {def.type}
          </Badge>
        </div>
        {def.localName && def.localName !== def.name && (
          <p className="text-lg text-muted-foreground mb-2">{hp("alsoKnownAs", { name: def.localName })}</p>
        )}
        <p className="text-base text-muted-foreground">{def.description || hp("noDescription")}</p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>{hp("celebratedIn")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {countryList.map((c) => (
              <Link
                key={c.code}
                href={`/holidays/${c.code.toLowerCase()}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors text-sm"
              >
                <span>{c.flag}</span>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{hp("dates")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{hp("year")}</TableHead>
                <TableHead>{hp("date")}</TableHead>
                <TableHead>{hp("dayOfWeek")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dates.map((d) => {
                const dateObj = new Date(d.date + "T12:00:00");
                return (
                  <TableRow key={d.date}>
                    <TableCell className="font-medium">
                      {dateObj.getFullYear()}
                    </TableCell>
                    <TableCell>
                      {dateObj.toLocaleDateString(locale, {
                        month: "long",
                        day: "numeric",
                      })}
                    </TableCell>
                    <TableCell>
                      {dateObj.toLocaleDateString(locale, { weekday: "long" })}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
