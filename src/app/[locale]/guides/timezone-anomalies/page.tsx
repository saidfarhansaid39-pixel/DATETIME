import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Unusual Time Zones: 30-Minute and 45-Minute Offsets Guide",
    description: "Not all time zones are one hour apart. Discover the world's unusual time zones with 30-minute and 45-minute offsets, including India, Nepal, Iran, and more.",
    keywords: ["unusual time zones", "30 minute time zone", "45 minute time zone", "half hour time zone", "India time zone", "Nepal time zone", "Chatham Islands time", "strange time zones"],
    openGraph: {
      title: "Unusual Time Zones: 30-Minute and 45-Minute Offsets Guide",
      description: "Not all time zones are one hour apart. Discover the world's unusual time zones with 30-minute and 45-minute offsets.",
      type: "article",
    },
    alternates: getAlternates(locale, "/guides/timezone-anomalies"),
  };
}

export default async function TimezoneAnomaliesGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: "Time", href: "/time" },
          { label: "Guides", href: "/guides" },
          { label: "Unusual Time Zones" },
        ]}
        className="mb-6"
      />

      <article className="prose prose-gray max-w-none">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Unusual Time Zones: 30-Minute and 45-Minute Offsets</h1>
        <p className="text-muted-foreground mb-8">Explore the world&apos;s time zones that break the one-hour rule, why they exist, and the fascinating stories behind their unusual offsets.</p>

        <h2>Why Unusual Offsets Exist</h2>
        <p>Most time zones are exactly one hour apart, corresponding to 15-degree slices of longitude. However, many countries and territories deviate from this system due to political decisions, geographic positioning, and historical reasons. Some nations choose a fractional offset to better align daylight with daily schedules, while others do so to assert independence from neighboring countries or former colonial powers. These fractional offsets create the 30-minute and 45-minute time zones that stand out on any world map.</p>

        <h2>30-Minute Offset Zones</h2>
        <p>Several regions around the world use a 30-minute offset from UTC:</p>
        <ul>
          <li><strong>India</strong> (UTC+5:30) — the most populous country with a half-hour offset</li>
          <li><strong>Iran</strong> (UTC+3:30) — observed year-round in Iran</li>
          <li><strong>Myanmar</strong> (UTC+6:30) — formerly known as Burma Time</li>
          <li><strong>Afghanistan</strong> (UTC+4:30) — one of three zones at this offset</li>
          <li><strong>Newfoundland</strong> (UTC-3:30) — a Canadian province with its own time zone</li>
          <li><strong>Venezuela</strong> (was UTC-4:30 until 2016, now UTC-4)</li>
          <li><strong>Sri Lanka</strong> (UTC+5:30) — shares India&apos;s offset</li>
          <li><strong>Marquesas Islands</strong> (UTC-9:30) — part of French Polynesia</li>
        </ul>

        <h2>45-Minute Offset Zones</h2>
        <p>Only three places in the world use a 45-minute offset, making them truly unique:</p>
        <ul>
          <li><strong>Nepal</strong> (UTC+5:45) — based on the local mean time of Kathmandu</li>
          <li><strong>Chatham Islands</strong> (UTC+12:45) — a territory of New Zealand</li>
          <li><strong>Eucla</strong> (UTC+8:45) — a remote region in Western Australia</li>
        </ul>

        <h2>Why India Uses UTC+5:30</h2>
        <p>Before independence, India had multiple time zones, including Bombay Time and Calcutta Time. After gaining independence in 1947, India chose a single time zone with a 30-minute offset to balance sunrise and sunset times across the country&apos;s vast east-west expanse. The city of Allahabad (now Prayagraj) was chosen as the reference longitude. Despite ongoing debates about splitting the country into two time zones, the single UTC+5:30 offset remains in place today.</p>

        <h2>Nepal&apos;s Unique UTC+5:45</h2>
        <p>Nepal set its time zone to UTC+5:45 based on the local mean time of its capital, Kathmandu, specifically measured at the ridge of Mount Gaurishankar. This 15-minute deviation from India&apos;s time zone also serves to assert Nepal&apos;s independence from its powerful neighbor. Nepal is one of only three places on Earth that use a 45-minute offset, making it a remarkable outlier in global timekeeping.</p>

        <h2>Related Tools</h2>
        <ul>
          <li><Link href="/time/timezone-converter" className="text-primary underline underline-offset-4">Timezone Converter</Link> — Convert time between any two zones, including fractional offsets</li>
          <li><Link href="/time/world-clock" className="text-primary underline underline-offset-4">World Clock</Link> — Current time in cities with unusual offsets</li>
          <li><Link href="/timezones" className="text-primary underline underline-offset-4">All Timezones</Link> — Browse every IANA time zone by offset</li>
          <li><Link href="/guides/dst" className="text-primary underline underline-offset-4">What Is DST?</Link> — How daylight saving affects time zones</li>
          <li><Link href="/guides/timezones" className="text-primary underline underline-offset-4">How Many Time Zones?</Link> — Complete guide to global time zones</li>
        </ul>
      </article>
    </div>
  );
}
