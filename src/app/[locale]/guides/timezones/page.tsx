import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "How Many Time Zones Are There? Complete Guide",
    description: "There are 40 time zones in total, including fractional zones. Learn how time zones work, why some countries have multiple zones, and which countries use fractional offsets.",
    keywords: ["how many time zones", "time zones count", "timezone facts", "world time zones", "UTC time zones explained"],
    openGraph: {
      title: "How Many Time Zones Are There? Complete Guide",
      description: "There are 40 time zones in total, including fractional zones. Learn how time zones work and why some countries have multiple zones.",
      type: "article",
    },
    alternates: getAlternates(locale, "/guides/timezones"),
  };
}

export default async function TimezonesGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: "Time", href: "/time" },
          { label: "Guides", href: "/guides" },
          { label: "How Many Time Zones?" },
        ]}
        className="mb-6"
      />

      <article className="prose prose-gray max-w-none">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">How Many Time Zones Are There?</h1>
        <p className="text-muted-foreground mb-8">A complete guide to understanding the world&apos;s time zones, fractional offsets, and why timekeeping is more complex than you think.</p>

        <h2>The Quick Answer</h2>
        <p>There are <strong>40 time zones</strong> in total when counting all fractional-hour offsets, including the 24 primary one-hour zones and 16 additional zones with 15, 30, or 45-minute offsets. The International Date Line creates further variations.</p>

        <h2>Why More Than 24?</h2>
        <p>If every country followed the original one-hour-per-zone system, there would be exactly 24 time zones. However, several factors create additional zones:</p>
        <ul>
          <li><strong>Half-hour zones:</strong> Countries like India (UTC+5:30), Iran (UTC+3:30), and Afghanistan (UTC+4:30) use 30-minute offsets.</li>
          <li><strong>Quarter-hour zones:</strong> Nepal (UTC+5:45), the Chatham Islands of New Zealand (UTC+12:45), and the Australian Eucla region (UTC+8:45) use 45-minute offsets.</li>
          <li><strong>Daylight saving time (DST):</strong> Many countries shift their clocks forward by one hour during summer, creating temporary additional time zone offsets.</li>
          <li><strong>The International Date Line:</strong> This line zigzags to avoid cutting through countries and island groups, creating 12-hour offsets on opposite sides.</li>
        </ul>

        <h2>Countries with the Most Time Zones</h2>
        <p>Some countries span multiple time zones due to their large geographic size:</p>
        <ul>
          <li><strong>France:</strong> 13 time zones (including overseas territories) — the most of any country</li>
          <li><strong>United States:</strong> 11 time zones (including territories)</li>
          <li><strong>Russia:</strong> 11 time zones</li>
          <li><strong>United Kingdom:</strong> 9 time zones (including overseas territories)</li>
          <li><strong>Australia:</strong> 5 time zones (including external territories)</li>
        </ul>

        <h2>How Are Time Zones Measured?</h2>
        <p>Time zones are defined by their offset from <strong>Coordinated Universal Time (UTC)</strong>, the world&apos;s time standard. UTC replaced Greenwich Mean Time (GMT) as the global time reference in 1972. Each time zone is typically one hour (15 degrees of longitude) wide, but political and geographic boundaries often cause deviations.</p>

        <h2>Related Tools</h2>
        <p>Explore our time tools to work with time zones:</p>
        <ul>
          <li><Link href="/time/timezone-converter" className="text-primary underline underline-offset-4">Timezone Converter</Link> — Convert time between any two time zones</li>
          <li><Link href="/time/world-clock" className="text-primary underline underline-offset-4">World Clock</Link> — Current time in cities worldwide</li>
          <li><Link href="/time/meeting-planner" className="text-primary underline underline-offset-4">Meeting Planner</Link> — Find overlapping business hours across time zones</li>
          <li><Link href="/timezones" className="text-primary underline underline-offset-4">All Timezones</Link> — Browse all IANA time zones</li>
        </ul>
      </article>
    </div>
  );
}
