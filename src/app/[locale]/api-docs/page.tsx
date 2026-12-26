import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import NextLink from "next/link";
import { JsonLd } from "@/components/shared/json-ld";

export const revalidate = 86400;

const ENDPOINTS = [
  { path: "/api/exchange/rates", params: "base — ISO currency code (default USD)", example: "/api/exchange/rates?base=USD" },
  { path: "/api/holidays", params: "country — ISO code; year — optional", example: "/api/holidays?country=US&year=2026" },
  { path: "/api/timezone/info", params: "tz — IANA time zone name", example: "/api/timezone/info?tz=Europe/Paris" },
  { path: "/api/history/on-this-day", params: "month, day — 1–12 and 1–31", example: "/api/history/on-this-day?month=7&day=20" },
  { path: "/api/weather/cities", params: "slugs — comma-separated city slugs", example: "/api/weather/cities?slugs=tokyo,london,paris" },
  { path: "/api/cities/slugs", params: "none", example: "/api/cities/slugs" },
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("apiDocsTitle"),
    description: t("apiDocsDesc"),
    keywords: ["free time API", "date API", "exchange rate API", "holiday API", "timezone API"],
    alternates: getAlternates(locale, "/api-docs"),
    robots: getRobotsForLocalePath(locale, "/api-docs"),
  };
}

export default async function ApiDocsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: t("apiDocsTitle"),
        acceptedAnswer: { "@type": "Answer", text: t("apiDocsDesc") },
      },
      {
        "@type": "Question",
        name: t("noAuth"),
        acceptedAnswer: { "@type": "Answer", text: t("apiDocsDesc") },
      },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={schema} />
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: t("apiDocsTitle") }]} />
      <Breadcrumbs items={[{ label: t("apiDocsTitle") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("apiDocsTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-6 max-w-2xl">{t("apiDocsDesc")}</p>
      <Badge variant="secondary" className="mb-8">{t("noAuth")}</Badge>

      <div className="space-y-4">
        {ENDPOINTS.map((ep) => (
          <Card key={ep.path}>
            <CardContent className="p-5">
              <p className="text-sm font-semibold">{t("endpoint")}: <code className="text-primary">{ep.path}</code></p>
              <p className="text-sm text-muted-foreground mt-1">{t("parameters")}: {ep.params}</p>
              <p className="text-sm mt-2">{t("example")}: <NextLink className="text-primary hover:underline break-all" href={ep.example} prefetch={false}>{ep.example}</NextLink></p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/widgets/embed" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{t("embedTitle")} →</Link>
        <Link href="/widgets" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{common("nav.widgets")} →</Link>
      </div>
    </div>
  );
}
