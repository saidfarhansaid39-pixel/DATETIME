import type { City, Country, Timezone } from "@/lib/types";
import type { AstronomyData } from "@/lib/astronomy";
import type { HolidayData } from "@/data/holidays";
import { generateAboutSection, generateFAQs } from "@/lib/seo-content";
import { getNearbyCities } from "@/lib/nearby-cities";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  city: City;
  country?: Country;
  tz?: Timezone;
  astronomy?: AstronomyData;
  holidays: HolidayData[];
  faqHeading?: string;
  locale?: string;
}

const NEARBY_LABEL: Record<string, (name: string) => string> = {
  en: (name) => `Cities Near ${name}`,
  fr: (name) => `Villes près de ${name}`,
  ar: (name) => `مدن قريبة من ${name}`,
  es: (name) => `Ciudades cerca de ${name}`,
  de: (name) => `Städte in der Nähe von ${name}`,
  it: (name) => `Città vicino a ${name}`,
  pt: (name) => `Cidades perto de ${name}`,
  ja: (name) => `${name}付近の都市`,
};

function nearbyLabel(locale: string | undefined, name: string) {
  const base = (locale || "en").toLowerCase().split("-")[0];
  return (NEARBY_LABEL[base] || NEARBY_LABEL.en)(name);
}

export function CitySEOContent({ city, country, tz, astronomy, holidays, faqHeading = "Frequently Asked Questions", locale }: Props) {
  const about = generateAboutSection(city, country, tz, astronomy, locale);
  const faqs = generateFAQs(city, country, tz, astronomy, holidays, locale);
  const nearby = getNearbyCities(city.slug, 10);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: `${city.name}, ${country?.name || city.countryName}`,
        description: about.paragraphs[0] || `${city.name}, ${country?.name || city.countryName}`,
        url: `https://datetimefrom.com/${locale || "en"}/time/city/${city.slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* About Section */}
      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{about.heading}</h2>
          {about.paragraphs.map((p, i) => (
            <p key={i} className="text-sm text-muted-foreground mb-3 leading-relaxed">{p}</p>
          ))}
        </CardContent>
      </Card>

      {/* FAQ Section */}
      <Card className="mb-6">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{faqHeading}</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i}>
                <h3 className="text-sm font-medium mb-1">{faq.question}</h3>
                <p className="text-sm text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Nearby Cities Section */}
      {nearby.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">{nearbyLabel(locale, city.name)}</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {nearby.map((n) => (
                <Link
                  key={n.slug}
                  href={`/cities/${n.slug}`}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors text-sm"
                >
                  <span className="font-medium">{n.name}</span>
                  <span className="text-xs text-muted-foreground">{n.distance.toFixed(0)} km</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
