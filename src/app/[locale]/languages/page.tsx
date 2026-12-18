import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { languages } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "languages" });
  return {
    title: `${t("title")}`,
    description: "Explore world languages by speaker count, writing direction, and region.",
    keywords: ["world languages", "language list", "most spoken languages", "language speakers", "language direction"],
    openGraph: {
      title: `${t("title")}`,
      description: "Explore world languages by speaker count, writing direction, and region.",
      type: "website",
    },
    alternates: getAlternates(locale, "/languages"),
  };
}

export default function LanguagesPage() {
  const t = useTranslations("languages");
  const commonT = useTranslations("common");

  const sortedLangs = [...languages].sort((a, b) => b.speakers - a.speakers);
  const langItemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "World Languages",
    description: "Browse languages from around the world with speaker counts and writing directions.",
    numberOfItems: languages.length,
    itemListElement: sortedLangs.slice(0, 50).map((lang, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${lang.name} (${lang.nativeName})`,
      url: `https://datetimefrom.com/languages/${lang.code}`,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={langItemListSchema as Record<string, unknown>} />
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.languages") }]} />
      <Breadcrumbs items={[{ label: commonT("nav.languages") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">Explore languages from around the world</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {languages.map((lang) => (
          <Link key={lang.code} href={`/languages/${lang.code}`}>
            <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-base group-hover:text-primary transition-colors">
                    {lang.nativeName}
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">{lang.code}</Badge>
                </div>
                <CardDescription>{lang.name}</CardDescription>
                <p className="text-xs text-muted-foreground mt-2">
                  {(lang.speakers / 1000000).toFixed(0)}M speakers · {lang.direction === "rtl" ? "RTL" : "LTR"}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
