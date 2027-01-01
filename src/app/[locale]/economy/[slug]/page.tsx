import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/json-ld";
import { countries, getCountrySlug } from "@/lib/data";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) return {};
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: te("economyTitle", { name: country.name }),
    description: te("economyDesc", { name: country.name }),
    alternates: getAlternates(locale, `/economy/${slug}`),
    robots: getRobotsForLocalePath(locale, `/economy/${slug}`),
  };
}

export default async function EconomyPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: te("faqCurrencyQ", { country: country.name }),
            acceptedAnswer: { "@type": "Answer", text: te("faqCurrencyA", { country: country.name, currency: country.currency }) },
          },
          {
            "@type": "Question",
            name: te("faqPhoneCodeQ", { country: country.name }),
            acceptedAnswer: { "@type": "Answer", text: te("faqPhoneCodeA", { country: country.name, code: country.phoneCode }) },
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <JsonLd data={jsonLd as Record<string, unknown>} />
      <Breadcrumbs
        items={[
          { label: te("browseCountries"), href: "/countries" },
          { label: country.name, href: `/countries/${slug}` },
          { label: "Economy" },
        ]}
        className="mb-6"
      />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{country.name} Economy</h1>
      <p className="text-muted-foreground mb-6">{te("economicInfo", { name: country.name })}</p>

      <div className="flex flex-wrap gap-2 mb-8">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/countries/${slug}`}>{te("countryOverview")}</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/geography/${slug}`}>{te("geography")}</Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/climate/${slug}`}>{te("climate")}</Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("currency")}</h2>
            <p className="text-3xl font-bold mb-1">{country.currency}</p>
            <p className="text-sm text-muted-foreground">{te("officialCurrencyCode")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{te("phoneCode")}</h2>
            <p className="text-3xl font-bold mb-1">{country.phoneCode}</p>
            <p className="text-sm text-muted-foreground">{te("internationalDialingCode")}</p>
          </CardContent>
        </Card>
      </div>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-3">{te("aboutEconomy", { name: country.name })}</h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          {country.name} uses the {country.currency} as its official currency and the international dialing code is {country.phoneCode}. Economic indicators such as GDP, exports, imports, and unemployment rates provide insight into the country&apos;s economic health and development. These metrics help businesses, investors, and researchers make informed decisions about trade, investment, and market entry.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Detailed economic data for {country.name} is being compiled. Check back for updates on GDP figures, industry information, and other economic indicators. In the meantime, explore the country overview page for general information about {country.name}.
        </p>
      </section>
    </div>
  );
}
