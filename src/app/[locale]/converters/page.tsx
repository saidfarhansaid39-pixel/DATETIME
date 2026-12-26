import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { ToolCard } from "@/components/shared/tool-card";
import type { ToolCardData } from "@/lib/types";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  return {
    title: `${t("title")}`,
    description: t("description"),
    keywords: ["unit converter", "currency converter", "temperature converter", "measurement converter", "unit conversion"],
    openGraph: {
      title: `${t("title")}`,
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/converters"),
    robots: getRobotsForLocalePath(locale, "/converters"),
  };
}

export default async function ConvertersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "converters" });
  const commonT = await getTranslations({ locale, namespace: "common" });
  const cat = commonT("nav.converters");
  const tools: ToolCardData[] = [
    { id: "unit", title: t("unit"), description: t("unitDesc"), icon: "📐", href: "/converters/unit", category: cat },
    { id: "currency", title: t("currency"), description: t("currencyDesc"), icon: "💰", href: "/converters/currency", category: cat },
    { id: "temperature", title: t("temperature"), description: t("temperatureDesc"), icon: "🌡️", href: "/converters/temperature", category: cat },
    { id: "roman-numerals", title: "Roman Numerals", description: "Convert between numbers and Roman numerals.", icon: "🏛️", href: "/converters/roman-numerals", category: cat },
  ];

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.converters") }]} />
        <Breadcrumbs items={[{ label: commonT("nav.converters") }]} className="mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{t("description")}</p>
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-3">{t("introTitle")}</h2>
          <p className="text-muted-foreground leading-relaxed">{t("introContent")}</p>
        </section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="converters"
          currentPath={`/${locale}/converters`}
        />
      </div>
    </>
  );
}
