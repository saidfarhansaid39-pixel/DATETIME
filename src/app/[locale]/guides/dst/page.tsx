import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "What Is Daylight Saving Time? Complete Guide",
    description: "Daylight Saving Time (DST) is the practice of moving clocks forward by one hour during summer months. Learn how DST works, which countries use it, and why it remains controversial.",
    keywords: ["daylight saving time", "DST explained", "why do we have DST", "DST countries", "summer time", "clock change"],
    openGraph: {
      title: "What Is Daylight Saving Time? Complete Guide",
      description: "Daylight Saving Time (DST) is the practice of moving clocks forward by one hour during summer months. Learn how DST works and which countries use it.",
      type: "article",
    },
    alternates: getAlternates(locale, "/guides/dst"),
  };
}

export default async function DSTGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: "Time", href: "/time" },
          { label: "Guides", href: "/guides" },
          { label: "What Is DST?" },
        ]}
        className="mb-6"
      />

      <article className="prose prose-gray max-w-none">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">What Is Daylight Saving Time (DST)?</h1>
        <p className="text-muted-foreground mb-8">Everything you need to know about the practice of changing clocks twice a year, which countries participate, and the ongoing debate about its usefulness.</p>

        <h2>What Is DST?</h2>
        <p><strong>Daylight Saving Time (DST)</strong> is the seasonal practice of advancing clocks by one hour during the warmer months so that evening daylight lasts longer. Clocks are typically set forward by one hour in spring (often called &quot;spring forward&quot;) and set back by one hour in autumn (&quot;fall back&quot;).</p>
        <p>The primary purpose of DST is to make better use of natural daylight during the longer days of summer. By shifting daylight to the evening, supporters argue it saves energy, reduces traffic accidents, and promotes outdoor activities.</p>

        <h2>Which Countries Use DST?</h2>
        <p>DST is observed in approximately 70 countries worldwide, primarily in Europe and North America. Notable regions include:</p>
        <ul>
          <li><strong>North America:</strong> United States, Canada, Mexico (most of the country)</li>
          <li><strong>Europe:</strong> All EU countries, United Kingdom, Switzerland, Norway, Ukraine</li>
          <li><strong>South America:</strong> Chile, Paraguay, parts of Brazil</li>
          <li><strong>Oceania:</strong> Australia (some states), New Zealand</li>
          <li><strong>Middle East:</strong> Iran, Israel, Lebanon</li>
        </ul>
        <p>Most countries near the equator do not observe DST because daylight hours remain relatively consistent year-round. China, India, Japan, Russia, and most African countries do not use DST.</p>

        <h2>When Does DST Start and End?</h2>
        <p>The dates vary by country and hemisphere:</p>
        <ul>
          <li><strong>Northern Hemisphere (US, Canada, Europe):</strong> DST typically starts in March and ends in November (US) or October (Europe).</li>
          <li><strong>Southern Hemisphere (Chile, New Zealand):</strong> DST typically starts in September/October and ends in March/April.</li>
          <li><strong>Equatorial countries:</strong> Do not observe DST.</li>
        </ul>

        <h2>The Controversy</h2>
        <p>DST has been a subject of debate for decades. Critics argue that the energy savings are minimal or nonexistent, while the clock changes disrupt sleep patterns, increase health risks (heart attacks and strokes spike after the spring change), and cause confusion for international business.</p>
        <p>Several countries and regions have recently moved to abolish DST or make it permanent. The European Union voted to end mandatory DST in 2019 (pending implementation), and several US states have passed laws to adopt permanent DST (pending federal approval).</p>

        <h2>How DST Affects Time Conversion</h2>
        <p>DST is a critical factor when converting time between zones. Our <Link href="/time/timezone-converter" className="text-primary underline underline-offset-4">Timezone Converter</Link> automatically accounts for DST status in all supported cities, so you always get the correct offset without manual calculations.</p>

        <h2>Related Tools</h2>
        <ul>
          <li><Link href="/time/timezone-converter" className="text-primary underline underline-offset-4">Timezone Converter</Link> — Convert time with DST automatically handled</li>
          <li><Link href="/time/world-clock" className="text-primary underline underline-offset-4">World Clock</Link> — Check DST status for any city</li>
          <li><Link href="/timezones" className="text-primary underline underline-offset-4">All Timezones</Link> — Browse DST information per timezone</li>
        </ul>
      </article>
    </div>
  );
}
