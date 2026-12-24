import { prisma } from "@/lib/prisma";
import { getAllCities, getCitiesByCountryCode } from "@/lib/cities-server";

type CityLite = { id: string; name: string; countryCode: string; population: number };
type CountryCityLite = { id: string; name: string; population: number; timezone: string; lat: number; lng: number };

/**
 * Queries DB-backed same-timezone cities, falling back to static city data when
 * the database is unavailable or not yet migrated.
 */
export async function getSameTimezoneCities(
  timezone: string,
  excludeSlug: string,
  limit = 5,
): Promise<CityLite[]> {
  try {
    return await prisma.city.findMany({
      where: { timezone, NOT: { id: excludeSlug } },
      orderBy: { population: "desc" },
      take: limit,
      select: { id: true, name: true, countryCode: true, population: true },
    });
  } catch {
    const exclude = getAllCities().find((c) => c.slug === excludeSlug)?.slug
      ?? excludeSlug.replace(/-[a-z]{2}$/, "");
    return getAllCities()
      .filter((c) => c.timezone === timezone && c.slug !== exclude)
      .sort((a, b) => b.population - a.population)
      .slice(0, limit)
      .map((c) => ({
        id: c.slug,
        name: c.name,
        countryCode: c.countryCode,
        population: c.population,
      }));
  }
}

/**
 * Queries DB-backed cities for a country, falling back to static city data when
 * the database is unavailable or not yet migrated.
 */
export async function getCountryCities(
  countryCode: string,
  limit = 50,
): Promise<{ count: number; cities: CountryCityLite[] }> {
  try {
    const [count, cities] = await Promise.all([
      prisma.city.count({ where: { countryCode } }),
      prisma.city.findMany({
        where: { countryCode },
        orderBy: { population: "desc" },
        take: limit,
        select: { id: true, name: true, population: true, timezone: true, lat: true, lng: true },
      }),
    ]);
    return { count, cities };
  } catch {
    const all = getCitiesByCountryCode(countryCode).sort((a, b) => b.population - a.population);
    return {
      count: all.length,
      cities: all.slice(0, limit).map((c) => ({
        id: c.slug,
        name: c.name,
        population: c.population,
        timezone: c.timezone,
        lat: c.lat,
        lng: c.lng,
      })),
    };
  }
}
