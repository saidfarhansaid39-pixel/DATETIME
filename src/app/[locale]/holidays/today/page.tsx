import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getTodayHolidaysWorldwide } from "@/lib/api/holidayService";
import { countries } from "@/lib/data";

export const revalidate = 3600;

function getMonthName(m: number): string {
  return ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m];
}

function getOrdinal(d: number): string {
  if (d > 3 && d < 21) return "th";
  return ["st", "nd", "rd"][(d % 10) - 1] || "th";
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Holidays Today",
    description: "See public holidays being observed today around the world.",
    keywords: ["holidays today", "today's holidays", "what holiday is today", "holidays on this date", "observances today"],
    alternates: getAlternates(locale, "/holidays/today"),
  };
}

export default async function HolidaysTodayPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "holidays" });
  const now = new Date();
  const todayHolidays = await getTodayHolidaysWorldwide(now);
  const todayLabel = new Intl.DateTimeFormat(locale, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(now);
  const countryName = new Map(countries.map((c) => [c.code.toUpperCase(), c.name]));

  const grouped = new Map<string, { name: string; localName: string; type: string; date: string; countries: string[] }>();
  for (const h of todayHolidays) {
    const key = `${h.date}|${h.name}`;
    const existing = grouped.get(key);
    if (existing) {
      if (h.countryCode && !existing.countries.includes(h.countryCode)) existing.countries.push(h.countryCode);
    } else {
      grouped.set(key, { name: h.name, localName: h.localName, type: h.type, date: h.date, countries: h.countryCode ? [h.countryCode] : [] });
    }
  }
  const items = Array.from(grouped.values()).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: t("title"), href: "/holidays" }, { label: t("today") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t("today")} — {todayLabel}</h1>
      <p className="text-lg text-muted-foreground mb-8">
        {items.length > 0
          ? `${items.length} holiday${items.length > 1 ? "s" : ""} observed today across tracked countries.`
          : "No major public holidays found for today in tracked countries."}
      </p>

      {items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((h) => (
            <Card key={`${h.date}-${h.name}`} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg font-semibold mb-1">{h.name}</h2>
                {h.localName !== h.name && <p className="text-sm text-muted-foreground mb-2">{h.localName}</p>}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <Badge variant="secondary" className="text-xs">{h.type}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-2">Observed in {h.countries.length} countr{h.countries.length === 1 ? "y" : "ies"}</p>
                <div className="flex flex-wrap gap-1.5">
                  {h.countries.slice(0, 8).map((cc) => (
                    <Link key={cc} href={`/holidays/${cc.toLowerCase()}`} className="text-xs underline underline-offset-2 hover:text-primary">
                      {countryName.get(cc.toUpperCase()) || cc}
                    </Link>
                  ))}
                  {h.countries.length > 8 && <span className="text-xs text-muted-foreground">+{h.countries.length - 8} more</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No major public holidays found for today.</p>
          <Link href="/holidays" className="text-primary underline underline-offset-4 font-medium mt-2 inline-block">Browse all holidays →</Link>
        </Card>
      )}
    </div>
  );
}
