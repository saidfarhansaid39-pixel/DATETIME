import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { countries, getCountrySlug } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";

export const revalidate = 86400;

function parsePair(pair: string): { countryA: string; countryB: string } | null {
  const sep = "-vs-";
  const idx = pair.indexOf(sep);
  if (idx === -1) return null;
  return { countryA: pair.slice(0, idx), countryB: pair.slice(idx + sep.length) };
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; pair: string }> }): Promise<Metadata> {
  const { locale, pair } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const parsed = parsePair(pair);
  if (!parsed) return {};
  const cA = countries.find((c) => getCountrySlug(c) === parsed.countryA);
  const cB = countries.find((c) => getCountrySlug(c) === parsed.countryB);
  if (!cA || !cB) return {};
  return {
    title: te("compareCountriesTitle", { a: cA.name, b: cB.name }),
    description: te("compareCountriesDesc", { a: cA.name, b: cB.name }),
    alternates: getAlternates(locale, `/compare/countries/${pair}`),
    robots: getRobotsForLocalePath(locale, `/compare/countries/${pair}`),
  };
}

export default async function CountryComparisonPage({ params }: { params: Promise<{ locale: string; pair: string }> }) {
  const { locale, pair } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const commonT = await getTranslations({ locale, namespace: "common" });
  const parsed = parsePair(pair);
  if (!parsed) notFound();

  const cA = countries.find((c) => getCountrySlug(c) === parsed.countryA);
  const cB = countries.find((c) => getCountrySlug(c) === parsed.countryB);
  if (!cA || !cB) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: te("faqCountryDiffQ", { a: cA.name, b: cB.name }),
            acceptedAnswer: { "@type": "Answer", text: te("faqCountryDiffA", {
              a: cA.name, capitalA: cA.capital, currencyA: cA.currency, regionA: cA.region,
              b: cB.name, capitalB: cB.capital, currencyB: cB.currency, regionB: cB.region,
            }) },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs items={[{ label: commonT("nav.compare"), href: "/compare" }, { label: `${cA.name} vs ${cB.name}` }]} className="mb-6" />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{cA.flag} {cA.name} vs {cB.flag} {cB.name}</h1>
      <p className="text-muted-foreground mb-6">
        {te("compareCountriesDesc", { a: cA.name, b: cB.name })}
      </p>

      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{te("comparisonTable")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4 font-medium">{te("category")}</th>
                  <th className="text-left py-2 pr-4 font-medium">{cA.flag} {cA.name}</th>
                  <th className="text-left py-2 font-medium">{cB.flag} {cB.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("capital")}</td>
                  <td className="py-2 pr-4 font-medium">{cA.capital}</td>
                  <td className="py-2 font-medium">{cB.capital}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("region")}</td>
                  <td className="py-2 pr-4">{cA.region}</td>
                  <td className="py-2">{cB.region}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("subregion")}</td>
                  <td className="py-2 pr-4">{cA.subregion || "—"}</td>
                  <td className="py-2">{cB.subregion || "—"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("currency")}</td>
                  <td className="py-2 pr-4 font-mono">{cA.currency}</td>
                  <td className="py-2 font-mono">{cB.currency}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("phoneCode")}</td>
                  <td className="py-2 pr-4 font-mono">{cA.phoneCode}</td>
                  <td className="py-2 font-mono">{cB.phoneCode}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("languages")}</td>
                  <td className="py-2 pr-4">{cA.languages.join(", ")}</td>
                  <td className="py-2">{cB.languages.join(", ")}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 text-muted-foreground">{te("timezones")}</td>
                  <td className="py-2 pr-4">{cA.timezones.join(", ")}</td>
                  <td className="py-2">{cB.timezones.join(", ")}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        <Button variant="outline" asChild>
          <Link href={`/countries/${getCountrySlug(cA)}`}>{te("viewDetails", { name: cA.name })}</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={`/countries/${getCountrySlug(cB)}`}>{te("viewDetails", { name: cB.name })}</Link>
        </Button>
      </div>
    </div>
  );
}
