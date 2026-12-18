"use client";

import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { languages } from "@/lib/data";
import { notFound } from "next/navigation";

const languageDetails: Record<string, { greetings: string; countries: string[]; facts: string[] }> = {
  en: { greetings: "Hello!", countries: ["United States", "United Kingdom", "Canada", "Australia", "New Zealand"], facts: ["Most widely spoken language in the world", "Official language of 67 countries", "Over 1.5 billion speakers worldwide"] },
  ar: { greetings: "مرحباً", countries: ["Egypt", "Saudi Arabia", "Morocco", "UAE", "Iraq"], facts: ["Written right-to-left", "28 letters in the alphabet", "Official language of 26 countries"] },
  fr: { greetings: "Bonjour!", countries: ["France", "Canada", "Belgium", "Switzerland", "Morocco"], facts: ["Official language of 29 countries", "Romance language", "Over 300 million speakers"] },
  zh: { greetings: "你好", countries: ["China", "Taiwan", "Singapore"], facts: ["Most spoken language by native speakers", "Tonal language with 4 tones", "Uses logographic characters"] },
  hi: { greetings: "नमस्ते", countries: ["India", "Fiji"], facts: ["Official language of India", "Written in Devanagari script", "Over 600 million speakers"] },
  es: { greetings: "¡Hola!", countries: ["Spain", "Mexico", "Argentina", "Colombia", "Chile"], facts: ["Official language of 21 countries", "Romance language", "Over 550 million speakers"] },
  ja: { greetings: "こんにちは", countries: ["Japan"], facts: ["Uses three writing systems: Kanji, Hiragana, Katakana", "Politeness is deeply embedded", "Over 125 million speakers"] },
  ko: { greetings: "안녕하세요", countries: ["South Korea", "North Korea"], facts: ["Unique alphabet: Hangul", "Linguistic isolate", "Over 82 million speakers"] },
  de: { greetings: "Hallo!", countries: ["Germany", "Austria", "Switzerland"], facts: ["Official language of 6 countries", "Germanic language", "Over 130 million speakers"] },
  pt: { greetings: "Olá!", countries: ["Brazil", "Portugal", "Angola", "Mozambique"], facts: ["Romance language", "Over 260 million speakers", "Official in 9 countries"] },
  ru: { greetings: "Здравствуйте", countries: ["Russia", "Belarus", "Kazakhstan"], facts: ["Cyrillic script", "Official language of 4 countries", "Over 255 million speakers"] },
};

export default function LanguagesLanguageClient() {
  const params = useParams();
  const code = params.language as string;
  const t = useTranslations("languages");
  const commonT = useTranslations("common");

  const lang = languages.find((l) => l.code === code);
  if (!lang) notFound();

  const details = languageDetails[code] || { greetings: "👋", countries: [], facts: [] };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: commonT("nav.languages"), href: "/languages" },
          { label: lang.name },
        ]}
        className="mb-6"
      />
      <div className="flex items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">{lang.name}</h1>
          <p className="text-lg text-muted-foreground mt-1">{lang.name}</p>
        </div>
        <Badge className="ml-auto">{lang.code}</Badge>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Greeting</p>
            <p className="text-3xl font-bold">{details.greetings}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-6 text-center">
            <p className="text-sm text-muted-foreground mb-2">Total Speakers</p>
            <p className="text-3xl font-bold">{(lang.speakers / 1000000).toFixed(0)}M</p>
            <p className="text-sm text-muted-foreground mt-1">{lang.direction === "rtl" ? "Right-to-Left" : "Left-to-Right"} script</p>
          </CardContent>
        </Card>
      </div>

      {details.countries.length > 0 && (
        <Card className="mb-8">
          <CardContent className="p-4 sm:p-6">
            <CardTitle className="mb-4">Countries Where Spoken</CardTitle>
            <div className="flex flex-wrap gap-2">
              {details.countries.map((c) => (
                <Badge key={c} variant="secondary">{c}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 sm:p-6">
          <CardTitle className="mb-4">Facts</CardTitle>
          <ul className="space-y-2">
            {details.facts.map((fact, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                {fact}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
