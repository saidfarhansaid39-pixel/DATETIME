import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { languages } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "keyboards" });
  return { title: t("title"), description: t("description"), alternates: getAlternates(locale, "/keyboards"),
    robots: getRobotsForLocalePath(locale, "/keyboards"), };
}

export default function KeyboardsPage() {
  const t = useTranslations("keyboards");
  const commonT = useTranslations("common");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: commonT("nav.home"), href: "/" }, { label: commonT("nav.keyboards") }]} />
      <Breadcrumbs items={[{ label: commonT("nav.keyboards") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("title")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("description")}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {languages.map((lang) => (
          <Link key={lang.code} href={`/keyboards/${lang.code}`}>
            <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base group-hover:text-primary transition-colors">
                    {lang.name} Keyboard
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">{lang.code}</Badge>
                </div>
                <CardDescription className="mt-1">{lang.nativeName}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
