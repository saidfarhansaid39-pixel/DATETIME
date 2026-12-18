import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { countries, getCountrySlug, timezones } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { getWeatherForCity } from "@/lib/api/weatherService";
import { getExchangeRate } from "@/lib/api/exchangeService";
import { JsonLd } from "@/components/shared/json-ld";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import CountryDetailClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) return {};
  const title = `Current Time in ${country.name} — Timezones, Cities & Holidays`;
  const description = `Current local time in ${country.name}, including timezones, major cities, holidays, weather, and country facts. Plan travel and calls with accurate ${country.name} time information.`;
  return {
    title,
    description,
    keywords: [`${country.name}`, `${country.name} current time`, `${country.name} timezone`, `${country.name} holidays`, `${country.name} cities`, `${country.name} information`],
    openGraph: {
      title,
      description,
      type: "website",
    },
    alternates: getAlternates(locale, `/countries/${slug}`),
  };
}

export default async function CountryPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;

  const country = countries.find((c) => getCountrySlug(c) === slug);
  if (!country) notFound();

  const prismaCityCount = await prisma.city.count({ where: { countryCode: country.code } });
  const topCities = await prisma.city.findMany({
    where: { countryCode: country.code },
    orderBy: { population: "desc" },
    take: 50,
    select: { id: true, name: true, population: true, timezone: true, lat: true, lng: true },
  });

  const capitalSlug = topCities.find(c => c.name.toLowerCase() === country.capital.toLowerCase())?.id;
  let weather: Awaited<ReturnType<typeof getWeatherForCity>> | null = null;
  let exchangeRate: Awaited<ReturnType<typeof getExchangeRate>> | null = null;
  try { if (capitalSlug) weather = await getWeatherForCity(capitalSlug, `${country.capital},${country.code}`); } catch {}
  try { if (country.currency) exchangeRate = await getExchangeRate("USD", country.currency); } catch {}

  const tzNames = country.timezones.slice(0, 3);
  const tzAbbrs = tzNames.map(n => timezones.find(t => t.name === n)?.abbreviation || "").filter(Boolean);
  const dstCheck = timezones.filter(t => country.timezones.includes(t.name));
  const anyDst = dstCheck.some(t => t.hasDST);

  const countrySchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Country",
        name: country.name,
        identifier: country.code,
        alternateName: country.nativeName,
        containsPlace: { "@type": "City", name: country.capital },
        address: { "@type": "PostalAddress", addressCountry: country.code },
      },
      {
        "@type": "Place",
        name: country.name,
        address: { "@type": "PostalAddress", addressCountry: country.code },
        containsPlace: { "@type": "City", name: country.capital },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://datetimefrom.com" },
          { "@type": "ListItem", position: 2, name: "Countries", item: "https://datetimefrom.com/en/countries" },
          { "@type": "ListItem", position: 3, name: country.name, item: `https://datetimefrom.com/en/countries/${slug}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          { "@type": "Question", name: `What time zone does ${country.name} use?`, acceptedAnswer: { "@type": "Answer", text: `${country.name} uses ${tzNames.join(", ")} time zone${tzNames.length > 1 ? "s" : ""}${tzAbbrs.length > 0 ? ` (${tzAbbrs.join(", ")})` : ""}. The current UTC offset is ${timezones.find(t => t.name === country.timezones[0])?.offset || "available on the timezone page"}.` } },
          { "@type": "Question", name: `What is the capital of ${country.name}?`, acceptedAnswer: { "@type": "Answer", text: `The capital of ${country.name} is ${country.capital}.` } },
          { "@type": "Question", name: `What currency does ${country.name} use?`, acceptedAnswer: { "@type": "Answer", text: `${country.name} uses the ${country.currency} as its official currency.` } },
          { "@type": "Question", name: `What languages are spoken in ${country.name}?`, acceptedAnswer: { "@type": "Answer", text: `The official language${country.languages.length > 1 ? "s" : ""} of ${country.name} ${country.languages.length > 1 ? "are" : "is"} ${country.languages.map(l => new Intl.DisplayNames("en", { type: "language" }).of(l) || l).join(", ")}.` } },
          { "@type": "Question", name: `Does ${country.name} observe Daylight Saving Time?`, acceptedAnswer: { "@type": "Answer", text: anyDst ? `Yes, some or all of ${country.name} observes DST.` : `No, ${country.name} does not observe Daylight Saving Time.` } },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={countrySchema as Record<string, unknown>} />
      <CountryDetailClient countryCode={country.code} capital={country.capital} topCities={topCities.map(c => ({ id: c.id, name: c.name, population: c.population, timezone: c.timezone, countryName: country.name, lat: c.lat, lng: c.lng }))} cityCount={prismaCityCount} weather={weather ? { tempC: weather.tempC, condition: weather.condition, icon: weather.icon, humidity: weather.humidity, windKph: weather.windKph, location: weather.location } : null} exchangeRate={exchangeRate ? { base: exchangeRate.base, target: exchangeRate.target, rate: exchangeRate.rate } : null} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          country={country.code}
          currentPath={`/${locale}/countries/${slug}`}
        />
      </div>
    </>
  );
}
