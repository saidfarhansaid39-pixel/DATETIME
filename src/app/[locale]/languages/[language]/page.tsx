import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { languages } from "@/lib/data";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import LanguagesLanguageClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; language: string }> }): Promise<Metadata> {
  const { locale, language } = await params;
  const lang = languages.find(l => l.code === language);
  return {
    title: lang ? `${lang.name} (${lang.nativeName})` : `Language: ${language}`,
    description: lang
      ? `Information about the ${lang.name} language. ${lang.speakers > 0 ? `Approximately ${(lang.speakers / 1e6).toFixed(0)} million speakers worldwide.` : ""} Direction: ${lang.direction === "rtl" ? "Right-to-left" : "Left-to-right"}.`
      : `Language information and facts for code: ${language}.`,
    alternates: getAlternates(locale, `/languages/${language}`),
  };
}

export default async function LanguageDetailPage({ params }: { params: Promise<{ locale: string; language: string }> }) {
  const { locale, language } = await params;
  return (
    <>
      <LanguagesLanguageClient />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="language-detail"
          currentPath={`/${locale}/languages/${language}`}
        />
      </div>
    </>
  );
}
