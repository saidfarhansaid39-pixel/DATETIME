import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  return {
    title: `${t("title")}`,
    description: t("description"),
    keywords: ["online calculators", "finance calculator", "math calculator", "health calculator", "education calculator"],
    openGraph: {
      title: `${t("title")}`,
      description: t("description"),
      type: "website",
    },
    alternates: getAlternates(locale, "/calculators"),
    robots: getRobotsForLocalePath(locale, "/calculators"),
  };
}

export default async function CalculatorsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "calculators" });
  const commonT = await getTranslations({ locale, namespace: "common" });
  const categories = [
    { title: t("finance"), desc: t("financeDesc"), icon: "🏦", href: "/calculators/finance" },
    { title: t("math"), desc: t("mathDesc"), icon: "🔢", href: "/calculators/math" },
    { title: t("health"), desc: t("healthDesc"), icon: "⚕️", href: "/calculators/health" },
    { title: t("education"), desc: t("educationDesc"), icon: "🎓", href: "/calculators/education" },
  ];

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.calculators") }]} />
        <Breadcrumbs items={[{ label: commonT("nav.calculators") }]} className="mb-6" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{t("description")}</p>
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-3">{t("introTitle")}</h2>
          <p className="text-muted-foreground leading-relaxed">{t("introContent")}</p>
        </section>
        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((cat) => (
            <Link key={cat.href} href={cat.href}>
              <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 text-2xl">
                      {cat.icon}
                    </div>
                    <div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">{cat.title}</CardTitle>
                      <CardDescription className="mt-1">{cat.desc}</CardDescription>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="calculators"
          currentPath={`/${locale}/calculators`}
        />
      </div>
    </>
  );
}
