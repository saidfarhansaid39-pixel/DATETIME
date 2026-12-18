import type { City, Country, Timezone } from "@/lib/types";
import type { AstronomyData } from "@/lib/astronomy";
import type { HolidayData } from "@/data/holidays";
import { generateAboutSection, generateFAQs } from "@/lib/seo-content";
import { getNearbyCities } from "@/lib/nearby-cities";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  city: City;
  country?: Country;
  tz?: Timezone;
  astronomy?: AstronomyData;
  holidays: HolidayData[];
}

export function CitySEOContent({ city, country, tz, astronomy, holidays }: Props) {
  const about = generateAboutSection(city, country, tz, astronomy);
  const faqs = generateFAQs(city, country, tz, astronomy, holidays);
  const nearby = getNearbyCities(city.slug, 10);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: `${city.name}, ${country?.name || city.countryName}`,
        description: `Information about ${city.name}, ${country?.name || city.countryName} including current local time, timezone, population, sunrise/sunset, and holidays.`,
        url: `https://datetimefrom.com/en/cities/${city.slug}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://datetimefrom.com" },
          { "@type": "ListItem", position: 2, name: "Cities", item: "https://datetimefrom.com/en/cities" },
          { "@type": "ListItem", position: 3, name: city.name, item: `https://datetimefrom.com/en/cities/${city.slug}` },
        ],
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
          <h2 className="text-lg font-semibold mb-4">Frequently Asked Questions</h2>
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
            <h2 className="text-lg font-semibold mb-4">Cities Near {city.name}</h2>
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
