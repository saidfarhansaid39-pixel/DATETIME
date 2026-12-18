import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "How Leap Years Work: A Complete Guide",
    description: "Learn how leap years work, why we have leap days (February 29), the rules for determining leap years, and the history of the Julian and Gregorian calendar reforms.",
    keywords: ["leap year explained", "how leap years work", "why do we have leap years", "February 29", "leap day", "Gregorian calendar leap year rules", "what is a leap year"],
    openGraph: {
      title: "How Leap Years Work: A Complete Guide",
      description: "Learn how leap years work, why we have leap days, the rules for determining leap years, and the history of calendar reforms.",
      type: "article",
    },
    alternates: getAlternates(locale, "/guides/leap-year"),
  };
}

export default async function LeapYearGuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs
        items={[
          { label: "Time", href: "/time" },
          { label: "Guides", href: "/guides" },
          { label: "Leap Years" },
        ]}
        className="mb-6"
      />

      <article className="prose prose-gray max-w-none">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">How Leap Years Work</h1>
        <p className="text-muted-foreground mb-8">A complete guide to understanding why we have February 29, the rules behind leap years, and the fascinating history of calendar reforms.</p>

        <h2>The Problem: The Extra Quarter Day</h2>
        <p>The Earth does not orbit the sun in exactly 365 days. A full solar year is approximately <strong>365.242 days</strong> long — about 365 days, 5 hours, 48 minutes, and 45 seconds. That extra 0.242 days (roughly a quarter of a day) accumulates over time. After four years, the extra quarter-days add up to nearly one full day.</p>

        <h2>The Solution: Leap Days</h2>
        <p>To keep our calendar aligned with the seasons, we add an extra day — <strong>February 29</strong> — every four years. This is called a <strong>leap day</strong>, and years that include it are called <strong>leap years</strong>. Without leap years, our calendar would drift by approximately 24 days every century, causing spring to eventually arrive in what we consider winter months.</p>

        <h2>The 3 Rules of Leap Years</h2>
        <p>Determining whether a year is a leap year follows three simple rules:</p>
        <ul>
          <li><strong>Rule 1:</strong> If the year is divisible by 4, it is a leap year.</li>
          <li><strong>Rule 2:</strong> If the year is divisible by 100, it is <em>not</em> a leap year.</li>
          <li><strong>Rule 3:</strong> If the year is divisible by 400, it <em>is</em> a leap year.</li>
        </ul>
        <p>For example, the year 2000 was a leap year (divisible by 400). The year 1900 was not a leap year (divisible by 100 but not 400). The year 2004 was a leap year (divisible by 4, not by 100). The year 2100 will not be a leap year.</p>

        <h2>The History of Leap Years</h2>
        <p>The concept of leap years dates back to ancient Rome. <strong>Julius Caesar</strong> introduced the <strong>Julian calendar</strong> in 45 BCE, which added a leap day every four years. However, this overcorrected slightly — the Julian calendar gained about one extra day every 128 years. In 1582, <strong>Pope Gregory XIII</strong> introduced the <strong>Gregorian calendar</strong>, which refined the system by removing three leap days every 400 years (the century rule). This is the calendar system most of the world uses today.</p>

        <h2>Fun Facts</h2>
        <p>People born on February 29 are called <strong>leaplings</strong> or <strong>leapers</strong>. There are approximately 5 million leaplings worldwide, and they typically celebrate their birthdays on February 28 or March 1 in non-leap years. The Gregorian calendar has exactly <strong>97 leap years every 400 years</strong> (not 100, as a simple &quot;every 4 years&quot; rule would suggest).</p>

        <h2>Related Tools</h2>
        <ul>
          <li><Link href="/date/duration-calculator" className="text-primary underline underline-offset-4">Duration Calculator</Link> — Calculate the exact time between two dates, including leap days</li>
          <li><Link href="/calendar" className="text-primary underline underline-offset-4">Calendar</Link> — View any month and year, including February 29 in leap years</li>
          <li><Link href="/date/business-days" className="text-primary underline underline-offset-4">Business Days Calculator</Link> — Count working days across any period</li>
          <li><Link href="/converters/unit" className="text-primary underline underline-offset-4">Unit Converter</Link> — Convert between time units and other measurements</li>
        </ul>
      </article>
    </div>
  );
}
