import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { countries } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; code: string }> }): Promise<Metadata> {
  const { locale, code: param } = await params;
  const countryCode = param.substring(0, 2).toUpperCase();
  const regionCode = param.substring(3);

  let region: { name: string; countryCode: string } | null = null;
  try {
    region = await prisma.region.findFirst({
      where: { code: regionCode, countryCode },
      select: { name: true, countryCode: true },
    });
  } catch {
    // Database unavailable or schema not migrated — no metadata for unknown regions.
  }

  if (!region) notFound();

  const country = countries.find((c) => c.code === region.countryCode);
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const cname = country?.name || region.countryCode;
  return {
    title: te("regionTitle", { region: region.name, country: cname }),
    description: te("citiesInRegion", { region: region.name, country: cname }),
    alternates: getAlternates(locale, `/regions/${param}`),
    robots: getRobotsForLocalePath(locale, `/regions/${param}`),
  };
}

const findRegionWithCities = (countryCode: string, regionCode: string) =>
  prisma.region.findFirst({
    where: { code: regionCode, countryCode },
    include: { cities: { orderBy: { population: "desc" }, take: 100 } },
  });

type RegionWithCities = Awaited<ReturnType<typeof findRegionWithCities>>;

export default async function RegionDetailPage({ params }: { params: Promise<{ locale: string; code: string }> }) {
  const { locale, code: param } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const countryCode = param.substring(0, 2).toUpperCase();
  const regionCode = param.substring(3);

  let region: RegionWithCities = null;
  try {
    region = await findRegionWithCities(countryCode, regionCode);
  } catch {
    // Database unavailable or schema not migrated — treat as unknown region.
  }

  if (!region) notFound();

  const t = await getTranslations("regions");
  const country = countries.find((c) => c.code === region.countryCode);
  const countryName = country?.name || region.countryCode;
  const countrySlug = countryName.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: t("title"), href: "/regions" },
          { label: region.name },
        ]}
        className="mb-6"
      />

      <div className="grid lg:grid-cols-[1fr,300px] gap-8">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">{country?.flag}</span>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold">{region.name}</h1>
              <p className="text-muted-foreground mt-1">
                {country?.flag} <Link href={`/countries/${countrySlug}`} className="hover:text-primary transition-colors">{countryName}</Link>
              </p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{t("cities")} {region.name}</h2>
            {region.cities.length === 0 ? (
              <p className="text-muted-foreground">{te("noCitiesFound")}</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {region.cities.map((city) => (
                  <Link key={city.id} href={`/cities/${city.id}`}>
                    <Card className="hover:border-primary/20 transition-all group">
                      <CardContent className="p-4">
                        <CardTitle className="text-sm group-hover:text-primary">{city.name}</CardTitle>
                        <CardDescription className="text-xs">
                          Pop: {city.population.toLocaleString()}
                        </CardDescription>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <h3 className="font-semibold mb-3">{t("country")}</h3>
              <Link href={`/countries/${countrySlug}`} className="flex items-center gap-2 text-sm hover:text-primary transition-colors">
                {country?.flag} {countryName}
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
