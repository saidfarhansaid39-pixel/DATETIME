import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { countries } from "@/data/countries";
import { cities } from "@/data/cities";
import ToolLinks from "./ToolLinks";
import GeoLinks from "./GeoLinks";
import { computeLinkBudget } from "./matrix-budget";

interface Props {
  locale: string;
  city?: string;
  country?: string;
  lang?: string;
  tool?: string;
  currentPath: string;
}

function getCountrySlug(country: { name: string }): string {
  return country.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default async function MatrixNavigation({
  locale, city, country, lang, tool, currentPath
}: Props) {
  const t = await getTranslations({ locale, namespace: "matrix" });

  const relatedTools: Array<{ slug: string; name: string; path: string }> = [];
  const relatedGeo: Array<{ slug: string; name: string; href: string }> = [];
  const neighborGeo: Array<{ slug: string; name: string; href: string }> = [];

  try {
  // Functional → Geographic (tool context → cities/countries)
  if (tool) {
    const cityRows = await prisma.cityTool.findMany({
      where: { tool: { slug: tool } },
      include: { tool: true },
      take: 10,
      orderBy: { rank: "asc" },
    });
    const citySlugs = [...new Set(cityRows.map(r => r.citySlug))];
    for (const slug of citySlugs) {
      const c = cities.find(ci => ci.slug === slug);
      if (c) {
        relatedGeo.push({ slug, name: c.name, href: `/${locale}/time/city/${slug}` });
      } else {
        const cDb = await prisma.city.findUnique({ where: { id: slug } }).catch(() => null);
        if (cDb) {
          relatedGeo.push({ slug, name: cDb.name, href: `/${locale}/time/city/${slug}` });
        }
      }
    }

    if (relatedGeo.length < 3) {
      const popularCities = await prisma.city.findMany({
        orderBy: { population: "desc" },
        take: 6,
      });
      for (const pc of popularCities) {
        if (!relatedGeo.some(rg => rg.slug === pc.id)) {
          relatedGeo.push({ slug: pc.id, name: pc.name, href: `/${locale}/time/city/${pc.id}` });
        }
      }
    }

    const countryRows = await prisma.countryTool.findMany({
      where: { tool: { slug: tool } },
      take: 10,
    });
    const countryCodes = [...new Set(countryRows.map(r => r.countryCode))];
    for (const code of countryCodes) {
      const c = countries.find(co => co.code === code);
      if (c) {
        relatedGeo.push({ slug: code, name: c.name, href: `/${locale}/holidays/${code.toLowerCase()}` });
      }
    }
  }

  // Geographic → Functional (city/country/language context → tools)
  if (country) {
    const rows = await prisma.countryTool.findMany({
      where: { countryCode: country },
      include: { tool: true },
      orderBy: { rank: "asc" },
    });
    for (const row of rows) {
      relatedTools.push({ slug: row.tool.slug, name: row.tool.name, path: row.tool.path });
    }
  }

  if (lang) {
    const rows = await prisma.languageTool.findMany({
      where: { langCode: lang },
      include: { tool: true },
    });
    for (const row of rows) {
      if (!relatedTools.some(t => t.slug === row.tool.slug)) {
        relatedTools.push({ slug: row.tool.slug, name: row.tool.name, path: row.tool.path });
      }
    }
  }

  if (city) {
    const rows = await prisma.cityTool.findMany({
      where: { citySlug: city },
      include: { tool: true },
    });
    for (const row of rows) {
      if (!relatedTools.some(t => t.slug === row.tool.slug)) {
        relatedTools.push({ slug: row.tool.slug, name: row.tool.name, path: row.tool.path });
      }
    }
  }

  // Geographic → Geographic neighbors
  if (city) {
    let cityId = city;
    let thisCity = await prisma.city.findUnique({ where: { id: city } });
    if (!thisCity) {
      const curated = cities.find(c => c.slug === city);
      if (curated) {
        const suffixed = `${curated.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").replace(/-+/g, "-")}-${curated.countryCode.toLowerCase()}`;
        thisCity = await prisma.city.findUnique({ where: { id: suffixed } });
        if (thisCity) cityId = suffixed;
      }
    }
    if (thisCity) {
      const sameCountry = await prisma.city.findMany({
        where: { countryCode: thisCity.countryCode, id: { not: cityId } },
        orderBy: { population: "desc" },
        take: 20,
      });
      for (const c of sameCountry) {
        neighborGeo.push({ slug: c.id, name: c.name, href: `/${locale}/time/city/${c.id}` });
      }
    }
  }

  if (country) {
    const sameRegion = countries
      .filter(c => {
        const thisCountry = countries.find(co => co.code === country);
        return thisCountry && c.region === thisCountry.region && c.code !== country;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    for (const c of sameRegion) {
      neighborGeo.push({ slug: c.code, name: `${c.flag} ${c.name}`, href: `/${locale}/countries/${getCountrySlug(c)}` });
    }
  }

  } catch {
    // The database is optional; fall back to curated local data when it is unavailable.
    if (tool) {
      for (const c of cities.slice(0, 6)) {
        if (!relatedGeo.some(rg => rg.slug === c.slug)) {
          relatedGeo.push({ slug: c.slug, name: c.name, href: `/${locale}/time/city/${c.slug}` });
        }
      }
    }
    if (city) {
      const curated = cities.find(c => c.slug === city || c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") === city);
      if (curated) {
        for (const c of cities.filter(x => x.countryCode === curated.countryCode && x.slug !== curated.slug).slice(0, 8)) {
          neighborGeo.push({ slug: c.slug, name: c.name, href: `/${locale}/time/city/${c.slug}` });
        }
      }
    }
  }

  const budget = computeLinkBudget(relatedTools.length, relatedGeo.length + neighborGeo.length);
  const trimmedTools = relatedTools.slice(0, budget.maxTools);
  const geoBudget = budget.maxGeo;
  const trimmedGeo = relatedGeo.slice(0, Math.ceil(geoBudget * 0.5));
  const trimmedNeighbors = neighborGeo.slice(0, geoBudget - trimmedGeo.length);

  if (trimmedTools.length === 0 && trimmedGeo.length === 0 && trimmedNeighbors.length === 0) return null;

  const headerClass = "text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2";
  const linkClass = "text-sm text-primary hover:underline underline-offset-2";

  return (
    <nav className="matrix-mesh border-t pt-4 mt-8" aria-label={t("label")}>
      {trimmedTools.length > 0 && (
        <ToolLinks
          links={trimmedTools}
          currentPath={currentPath}
          locale={locale}
          title={t("toolsInRegion")}
        />
      )}

      {trimmedNeighbors.length > 0 && (
        <section className="mb-6">
          <h3 className={headerClass}>{city ? "Nearby Cities" : "Neighboring Countries"}</h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {trimmedNeighbors.map(l => (
              <li key={l.slug}>
                <a href={l.href} className={`${linkClass} inline-block py-1.5`}>{l.name}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {trimmedGeo.length > 0 && (
        <GeoLinks
          links={trimmedGeo}
          currentPath={currentPath}
          locale={locale}
          title={t("regionsUsingTool")}
        />
      )}
    </nav>
  );
}
