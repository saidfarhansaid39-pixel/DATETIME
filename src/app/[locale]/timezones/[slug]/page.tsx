import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { timezones, getTimezoneSlug } from "@/lib/data";
import { JsonLd } from "@/components/shared/json-ld";
import MatrixNavigation from "@/components/mesh/MatrixNavigation";
import TimezonesSlugClient from "./client-page";
import { getServerNowMs } from "@/lib/server-time";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const te = await getTranslations({ locale, namespace: "toolExtras" });
  const tt = await getTranslations({ locale, namespace: "time" });
  const tz = timezones.find(t => getTimezoneSlug(t) === slug);
  const tzName = tz?.name || slug.replace(/-/g, "/").replace(/(^|\/)(\w)/g, (_, p, c) => p + c.toUpperCase());
  const title = te("timezoneTitle", { name: tzName });
  const description = tz
    ? `${tz.name} — ${tz.abbreviation}, UTC ${tz.offset}${tz.hasDST ? `, DST: ${tz.dstAbbreviation} ${tz.dstOffset}` : ""}.`
    : `${tzName} — ${tt("timezone").toLowerCase()}.`;
  return {
    title,
    description,
    keywords: [title, `${tzName} ${tt("currentTime").toLowerCase()}`, `UTC ${tz?.offset ?? ""}`.trim(), tz?.abbreviation ?? tzName],
    openGraph: { title, description },
    alternates: getAlternates(locale, `/timezones/${slug}`),
    robots: getRobotsForLocalePath(locale, `/timezones/${slug}`),
  };
}

export default async function TimezoneDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const tzT = await getTranslations({ locale, namespace: "timezones" });
  const tz = timezones.find(t => getTimezoneSlug(t) === slug);
  const displayName = tz?.name.split("/").pop()?.replace(/_/g, " ") || "";
  const tzSchema = tz ? {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: common("nav.home"), item: "https://timedate.online" },
          { "@type": "ListItem", position: 2, name: tzT("title"), item: "https://timedate.online/en/timezones" },
          { "@type": "ListItem", position: 3, name: displayName, item: `https://timedate.online/en/timezones/${slug}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          { "@type": "Question", name: `What time zone is ${displayName}?`, acceptedAnswer: { "@type": "Answer", text: `${displayName} is a time zone with abbreviation ${tz.abbreviation} and UTC offset ${tz.offset}.` } },
          { "@type": "Question", name: `Does ${displayName} observe DST?`, acceptedAnswer: { "@type": "Answer", text: tz.hasDST ? `Yes, ${displayName} observes Daylight Saving Time. The DST abbreviation is ${tz.dstAbbreviation} with offset ${tz.dstOffset}.` : `No, ${displayName} does not observe Daylight Saving Time.` } },
          { "@type": "Question", name: `What is the UTC offset of ${displayName}?`, acceptedAnswer: { "@type": "Answer", text: `${displayName} has a UTC offset of ${tz.offset}, which is ${tz.offsetMinutes} minutes from UTC.` } },
          { "@type": "Question", name: `Where is ${displayName} used?`, acceptedAnswer: { "@type": "Answer", text: `${displayName} is used in ${tz.name.split("/")[0].replace(/_/g, " ")} and covers ${tz.name.split("/")[1]?.replace(/_/g, " ") || "various locations"}.` } },
        ],
      },
    ],
  } : null;

  const initialNowMs = await getServerNowMs();

  return (
    <>
      {tzSchema && <JsonLd data={tzSchema as Record<string, unknown>} />}
      <TimezonesSlugClient initialNowMs={initialNowMs} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <MatrixNavigation
          locale={locale}
          tool="timezone-detail"
          currentPath={`/${locale}/timezones/${slug}`}
        />
      </div>
    </>
  );
}
