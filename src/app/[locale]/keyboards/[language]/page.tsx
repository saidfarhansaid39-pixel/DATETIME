import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { languages } from "@/data/languages";
import { KeyboardClientPage } from "./keyboard-client-page";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { JsonLd } from "@/components/shared/json-ld";
import { prisma } from "@/lib/prisma";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

export async function generateMetadata({ params }: { params: Promise<{ language: string; locale: string }> }): Promise<Metadata> {
  const { language, locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const lang = languages.find((l) => l.code === language);
  if (!lang) notFound();

  let layout: { seoContent: string | null } | null = null;
  try {
    layout = await prisma.layout.findUnique({
      where: { languageCode: language },
      select: { seoContent: true },
    });
  } catch {
    layout = null;
  }
  if (!layout) notFound();

  const title = te("keyboardMetaTitle", { name: lang.name });
  const description = layout.seoContent
    ? stripHtml(layout.seoContent).slice(0, 160)
    : te("keyboardMetaTitleAlt", { name: lang.name, native: lang.nativeName });

  return {
    title,
    description,
    openGraph: {
      title: te("keyboardMetaTitleAlt", { name: lang.name, native: lang.nativeName }),
      description,
    },
    alternates: getAlternates(locale, `/keyboards/${language}`),
    robots: getRobotsForLocalePath(locale, `/keyboards/${language}`),
  };
}

export default async function KeyboardPage({ params }: { params: Promise<{ language: string; locale: string }> }) {
  const { language, locale } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const commonT = await getTranslations("common");

  const lang = languages.find((l) => l.code === language);
  if (!lang) notFound();

  let layout: { faqContent: unknown; seoContent: string | null; keyMap: unknown } | null = null;
  try {
    layout = await prisma.layout.findUnique({
      where: { languageCode: language },
      select: { faqContent: true, seoContent: true, keyMap: true },
    });
  } catch {
    layout = null;
  }

  if (!layout) {
    return notFound();
  }

  const faq = layout.faqContent as { question: string; answer: string }[] | null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": commonT("nav.keyboards"), "item": `/${language}/keyboards` },
      { "@type": "ListItem", "position": 2, "name": `${lang.name} Keyboard` },
    ],
  };

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": `${lang.name} Keyboard`,
    "url": `https://timedate.online/${language}/keyboards/${lang.code}`,
    "applicationCategory": "UtilityApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript",
    "description": stripHtml(layout.seoContent ?? "").slice(0, 200),
  };

  const faqSchema = faq && faq.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faq.map((f) => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": { "@type": "Answer", "text": f.answer },
    })),
  } : null;

  return (
    <>
      <JsonLd id="breadcrumb-schema" data={breadcrumbSchema} />
      <JsonLd id="webapp-schema" data={webAppSchema} />
      {faqSchema && <JsonLd id="faq-schema" data={faqSchema} />}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs
          items={[
            { label: commonT("nav.keyboards"), href: "/keyboards" },
            { label: lang.name },
          ]}
          className="mb-6"
        />

        <div className="flex items-center gap-3 mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold">{lang.name} Keyboard</h1>
          <Badge>{lang.code}</Badge>
        </div>

        {layout.seoContent && (
          <section
            className="prose prose-sm sm:prose-base dark:prose-invert max-w-none mb-8"
            dangerouslySetInnerHTML={{ __html: layout.seoContent }}
          />
        )}

        {faq && faq.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-6">{te("faq")}</h2>
            <div className="space-y-4">
              {faq.map((f, i) => (
                <details key={i} className="group border rounded-lg overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer bg-muted/50 hover:bg-muted transition-colors font-medium">
                    {f.question}
                    <svg className="w-5 h-5 shrink-0 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="p-4 text-muted-foreground">{f.answer}</div>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>

      <KeyboardClientPage
        langName={lang.name}
        langCode={lang.code}
        langDirection={lang.direction as "ltr" | "rtl"}
        keyMap={layout.keyMap as Record<string, string[]>}
      />
    </>
  );
}
