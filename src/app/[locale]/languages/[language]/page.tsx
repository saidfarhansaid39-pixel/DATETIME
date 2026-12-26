import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { languages } from "@/lib/data";
import { getTranslations } from "next-intl/server";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import LanguagesLanguageClient from "./client-page";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; language: string }> }): Promise<Metadata> {
  const { locale, language } = await params;
  const lang = languages.find(l => l.code === language);
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: lang ? `${lang.name} (${lang.nativeName})` : `${te("language")}: ${language}`,
    description: lang
      ? `${te("languageInfoAbout", { name: lang.name })} ${lang.speakers > 0 ? te("approxSpeakers", { count: (lang.speakers / 1e6).toFixed(0) }) : ""} ${te("directionLabel")}: ${lang.direction === "rtl" ? te("rightToLeft") : te("leftToRight")}.`
      : `${te("languageInfoCode", { code: language })}`,
    alternates: getAlternates(locale, `/languages/${language}`),
    robots: getRobotsForLocalePath(locale, `/languages/${language}`),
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
