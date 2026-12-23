import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUpcomingHolidaysWorldwide } from "@/lib/api/holidayService";
import { countries } from "@/lib/data";

export const revalidate = 3600;

function formatDate(dateStr: string, locale: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return d.toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "holidays" });
  return {
    title: t("upcoming"),
    description: t("upcomingDesc"),
    keywords: ["upcoming holidays", "holidays this month", "next month holidays", "public holidays calendar", "observances coming up"],
    alternates: getAlternates(locale, "/holidays/upcoming"),
    robots: getRobotsForLocalePath(locale, "/holidays/upcoming"),
  };
}

export default async function UpcomingHolidaysPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "holidays" });
  const common = await getTranslations({ locale, namespace: "common" });
  const now = new Date();
  const upcoming = await getUpcomingHolidaysWorldwide(now, 60);
  const countryName = new Map(countries.map((c) => [c.code.toUpperCase(), c.name]));

  const grouped = new Map<string, { date: string; name: string; localName: string; type: string; countries: string[] }>();
  for (const h of upcoming) {
    const key = `${h.date}|${h.name}`;
    const existing = grouped.get(key);
    if (existing) {
      if (h.countryCode && !existing.countries.includes(h.countryCode)) existing.countries.push(h.countryCode);
    } else {
      grouped.set(key, { date: h.date, name: h.name, localName: h.localName, type: h.type, countries: h.countryCode ? [h.countryCode] : [] });
    }
  }
  const items = Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("title"), href: "/holidays" }, { label: t("upcoming") }]} />
      <Breadcrumbs items={[{ label: t("title"), href: "/holidays" }, { label: t("upcoming") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("upcoming")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("next60Days")}</p>

      {items.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">{t("noUpcomingHolidays")}</p>
          <Link href="/holidays" className="text-primary underline underline-offset-4 font-medium mt-2 inline-block">{t("browseAll")}</Link>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 120).map((h) => (
            <Card key={`${h.date}-${h.name}`} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground mb-1">{formatDate(h.date, locale)}</p>
                <h2 className="text-base font-semibold mb-1">{h.name}</h2>
                {h.localName !== h.name && <p className="text-sm text-muted-foreground mb-2">{h.localName}</p>}
                <div className="flex flex-wrap gap-1.5 mb-2">
                  <Badge variant="secondary" className="text-xs">{h.type}</Badge>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {h.countries.slice(0, 6).map((cc) => (
                    <Link key={cc} href={`/holidays/${cc.toLowerCase()}`} className="text-xs underline underline-offset-2 hover:text-primary">
                      {countryName.get(cc.toUpperCase()) || cc}
                    </Link>
                  ))}
                  {h.countries.length > 6 && <span className="text-xs text-muted-foreground">+{h.countries.length - 6}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
