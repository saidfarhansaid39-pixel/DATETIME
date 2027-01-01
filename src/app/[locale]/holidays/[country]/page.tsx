import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { countries } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CountryHolidaysClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; country: string }> }): Promise<Metadata> {
  const { locale, country } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const code = country.toUpperCase();
  const countryData = countries.find((c) => c.code === code);
  const name = countryData?.name || code;
  const title = te("holidaysIn", { name });
  const description = te("publicHolidaysFor", { name });
  return {
    title,
    description,
    openGraph: { title, description },
    alternates: getAlternates(locale, `/holidays/${country}`),
    robots: getRobotsForLocalePath(locale, `/holidays/${country}`),
  };
}

export default async function CountryHolidaysPage({
  params,
}: {
  params: Promise<{ locale: string; country: string }>;
}) {
  const { locale, country } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });

  const countryData = countries.find((c) => c.code === country.toUpperCase());
  if (!countryData) notFound();
  const countrySchema = countryData ? {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Country",
        name: countryData.name,
        identifier: countryData.code,
        alternateName: countryData.nativeName,
        address: { "@type": "PostalAddress", addressCountry: countryData.code },
      },
      {
        "@type": "WebPage",
        name: te("holidaysIn", { name: countryData.name }),
        description: te("publicHolidaysInCountry", { name: countryData.name }),
      },
    ],
  } : null;

  return (
    <>
      {countrySchema && <JsonLd data={countrySchema as Record<string, unknown>} />}
      <CountryHolidaysClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          country={country.toUpperCase()}
          currentPath={`/${locale}/holidays/${country}`}
        />
      </div>
    </>
  );
}
