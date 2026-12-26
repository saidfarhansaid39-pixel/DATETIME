import type { Metadata } from "next";
import { getAlternates, getRobotsForLocalePath } from "@/lib/seo-helpers";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export interface InfoSection {
  title: string;
  body?: string;
  bullets?: string[];
  links?: { label: string; href: string }[];
}

export interface InfoPageConfig {
  path: string;
  title: string;
  description: string;
  intro: string;
  crumbs: { label: string; href?: string }[];
  sections: InfoSection[];
}

export async function infoMetadata(locale: string, config: InfoPageConfig): Promise<Metadata> {
  return {
    title: config.title,
    description: config.description,
    keywords: [config.title, ...config.sections.map((s) => s.title)],
    openGraph: {
      title: config.title,
      description: config.description,
      type: "website",
    },
    alternates: getAlternates(locale, config.path),
    robots: getRobotsForLocalePath(locale, config.path),
  };
}

export function InfoPage({ config, homeLabel = "Home" }: { config: InfoPageConfig; homeLabel?: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: homeLabel, href: "/" }, ...config.crumbs]} />
      <Breadcrumbs items={config.crumbs} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{config.title}</h1>
      <p className="text-lg text-muted-foreground mb-10 max-w-2xl">{config.intro}</p>
      <div className="space-y-5">
        {config.sections.map((section, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold leading-tight tracking-tight mb-2">{section.title}</h2>
              {section.body && <p className="text-muted-foreground leading-relaxed mb-3">{section.body}</p>}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground">
                  {section.bullets.map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              )}
              {section.links && section.links.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {section.links.map((l) => (
                    <Link key={l.href} href={l.href} className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent transition-colors">
                      {l.label} →
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
