import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "UTC vs GMT: What's the Difference? Complete Guide",
    description: "UTC (Coordinated Universal Time) and GMT (Greenwich Mean Time) are often used interchangeably, but they're not the same. Learn the key differences, history, and when to use each standard.",
    keywords: ["UTC vs GMT", "difference between UTC and GMT", "what is UTC time", "Greenwich Mean Time explained", "Coordinated Universal Time", "UTC time standard", "GMT time zone"],
    openGraph: {
      title: "UTC vs GMT: What's the Difference? Complete Guide",
      description: "UTC and GMT are often used interchangeably, but they're not the same. Learn the key differences, history, and when to use each standard.",
      type: "article",
    },
    alternates: getAlternates(locale, "/guides/utc-vs-gmt"),
  };
}

export default async function UtcVsGmtGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: "Time", href: "/time" },
          { label: "Guides", href: "/guides" },
          { label: "UTC vs GMT" },
        ]}
        className="mb-6"
      />

      <article className="prose prose-gray max-w-none">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">UTC vs GMT: What&apos;s the Difference?</h1>
        <p className="text-muted-foreground mb-8">A clear explanation of how Coordinated Universal Time and Greenwich Mean Time differ, why people confuse them, and when to use each.</p>

        <h2>The Quick Answer</h2>
        <p><strong>GMT</strong> is a time zone used in the United Kingdom and some African countries. <strong>UTC</strong> is a time standard — the world&apos;s reference clock. They display the same current time, but GMT can observe daylight saving time offsets, while UTC never changes. In practice, UTC+0 and GMT during standard time are identical, but they serve different purposes.</p>

        <h2>What Is GMT?</h2>
        <p><strong>Greenwich Mean Time</strong> is the mean solar time at the Royal Observatory in Greenwich, London. From 1884 until 1972, it served as the world&apos;s primary time standard, used by navigators and astronomers worldwide. Today, GMT is a time zone used by the United Kingdom, Ireland, Iceland, Portugal, and several West African countries including Ghana and Senegal. These countries may switch to GMT+1 during summer months for daylight saving time.</p>

        <h2>What Is UTC?</h2>
        <p><strong>Coordinated Universal Time</strong> was introduced in 1972 as a more precise replacement for GMT. UTC is based on <strong>International Atomic Time (TAI)</strong>, which uses atomic clocks for extreme accuracy. To keep UTC within 0.9 seconds of astronomical time, leap seconds are added occasionally. Unlike GMT, UTC never observes daylight saving time — it is a constant reference point used by the internet, aviation, finance, and scientific communities worldwide.</p>

        <h2>Key Differences</h2>
        <ul>
          <li><strong>Nature:</strong> GMT is a time zone (can observe DST). UTC is a time standard (never changes).</li>
          <li><strong>Basis:</strong> GMT is based on astronomical observations (solar time at Greenwich). UTC is based on atomic clocks (TAI).</li>
          <li><strong>Usage:</strong> GMT is used in specific countries as their civil time. UTC is the universal reference from which all time zones are defined.</li>
          <li><strong>Precision:</strong> UTC is more precise, using atomic time with occasional leap second adjustments.</li>
        </ul>

        <h2>Why People Confuse Them</h2>
        <p>Because UTC+0 and GMT (without DST) show the same clock time, the terms are often used interchangeably in casual conversation. Many computer systems and internet protocols — including email headers and HTTP date headers — historically used &quot;GMT&quot; when they actually mean UTC. The aviation and broadcasting industries also frequently use &quot;Zulu time&quot; (military notation for UTC). This widespread conflation means most people treat them as the same thing, even though technically they are not.</p>

        <h2>Related Tools</h2>
        <ul>
          <li><Link href="/time/timezone-converter" className="text-primary underline underline-offset-4">Timezone Converter</Link> — Convert between UTC, GMT, and any other time zone</li>
          <li><Link href="/time/world-clock" className="text-primary underline underline-offset-4">World Clock</Link> — Current time in cities across all time zones</li>
          <li><Link href="/timezones" className="text-primary underline underline-offset-4">All Timezones</Link> — Browse every IANA time zone with its UTC offset</li>
          <li><Link href="/guides/timezones" className="text-primary underline underline-offset-4">How Many Time Zones?</Link> — Understanding the world&apos;s time zone system</li>
        </ul>
      </article>
    </div>
  );
}
