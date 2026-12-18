import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { timezones, getTimezoneSlug } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Timezones",
    description: "Browse timezones by offset",
    alternates: getAlternates(locale, "/timezones"),
  };
}

export default async function TimezonesIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "timezones" });
  const offsetGroups = [...new Set(timezones.map((tz) => tz.offset))].sort((a, b) => {
    const getMin = (o: string) => {
      const m = o.match(/UTC([+-]\d+)(?::(\d+))?/);
      if (!m) return 0;
      return parseInt(m[1]) * 60 + (parseInt(m[2]) || 0);
    };
    return getMin(a) - getMin(b);
  });

  const sortedTz = [...timezones].sort((a, b) => a.offsetMinutes - b.offsetMinutes);
  const tzItemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Timezones of the World",
    description: "Browse all timezones worldwide with UTC offsets, DST information, and abbreviations.",
    numberOfItems: timezones.length,
    itemListElement: sortedTz.slice(0, 50).map((tz, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${tz.name} (${tz.abbreviation}, UTC${tz.offset})`,
      url: `https://datetimefrom.com/timezones/${getTimezoneSlug(tz)}`,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={tzItemListSchema as Record<string, unknown>} />
      <Breadcrumbs items={[{ label: t("title") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">
        {t("description")}
      </p>

      <div className="grid gap-3 sm:grid-cols-3 mb-10">
        <Link href="/timezones/abbreviations">
          <Card className="h-full hover:border-primary/20 hover:shadow-md transition-all">
            <CardContent className="p-4">
              <CardTitle className="text-base mb-1">Time Zone Abbreviations</CardTitle>
              <CardDescription>What UTC, GMT, EST, PST, CET and other codes mean.</CardDescription>
            </CardContent>
          </Card>
        </Link>
        <Link href="/timezones/map">
          <Card className="h-full hover:border-primary/20 hover:shadow-md transition-all">
            <CardContent className="p-4">
              <CardTitle className="text-base mb-1">World Time Zone Map</CardTitle>
              <CardDescription>How UTC offsets and the date line divide the globe.</CardDescription>
            </CardContent>
          </Card>
        </Link>
        <Link href="/time/dst-changes">
          <Card className="h-full hover:border-primary/20 hover:shadow-md transition-all">
            <CardContent className="p-4">
              <CardTitle className="text-base mb-1">DST Changes Worldwide</CardTitle>
              <CardDescription>When clocks move forward or back around the world.</CardDescription>
            </CardContent>
          </Card>
        </Link>
      </div>

      {offsetGroups.map((offset) => {
        const group = timezones.filter((tz) => tz.offset === offset);
        return (
          <div key={offset} className="mb-6">
            <h2 className="text-lg font-semibold mb-3">{offset}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.map((tz) => (
                <Link key={tz.id} href={`/timezones/${getTimezoneSlug(tz)}`}>
                  <Card className="hover:border-primary/20 hover:shadow-md transition-all group">
                    <CardContent className="p-3 flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm group-hover:text-primary transition-colors">
                          {tz.name.split("/").pop()?.replace(/_/g, " ")}
                        </CardTitle>
                        <CardDescription className="text-xs">{tz.name}</CardDescription>
                      </div>
                      <span className="text-xs font-mono font-medium text-muted-foreground">{tz.abbreviation}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
      <MatrixNavigation locale={locale} tool="timezones" currentPath={`/${locale}/timezones`} />
    </div>
  );
}
