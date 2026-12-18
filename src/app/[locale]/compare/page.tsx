import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Compare Cities & Countries",
    description: "Compare cities and countries side by side — time, timezone, population, and more.",
    alternates: getAlternates(locale, "/compare"),
  };
}

export default async function CompareIndexPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Compare" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">Compare Cities & Countries</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Side by side comparisons of time, timezone, population, and key facts.
      </p>

      <div className="grid sm:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <CardTitle className="text-xl mb-2">Compare Cities</CardTitle>
            <CardDescription className="mb-4">
              Compare current local time, timezone, UTC offset, population, and astronomy between two cities.
            </CardDescription>
            <Button asChild>
              <Link href="/cities">Browse Cities</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <CardTitle className="text-xl mb-2">Compare Countries</CardTitle>
            <CardDescription className="mb-4">
              Compare capital, region, currency, languages, timezones, and phone codes between two countries.
            </CardDescription>
            <Button asChild>
              <Link href="/countries">Browse Countries</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
