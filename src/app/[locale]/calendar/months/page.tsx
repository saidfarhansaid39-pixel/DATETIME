import type { Metadata } from "next";
import { infoMetadata, InfoPage, type InfoPageConfig } from "@/components/shared/info-page";

const months = [
  ["January", "31 days", "Named after Janus, the Roman god of beginnings."],
  ["February", "28 days (29 in leap years)", "The shortest month, extended every four years."],
  ["March", "31 days", "Named after Mars, the Roman god of war."],
  ["April", "30 days", "Possibly from Latin aperire, 'to open'."],
  ["May", "31 days", "Named after Maia, a Roman goddess of growth."],
  ["June", "30 days", "Named after Juno, queen of the Roman gods."],
  ["July", "31 days", "Named after Julius Caesar."],
  ["August", "31 days", "Named after Emperor Augustus."],
  ["September", "30 days", "From Latin septem, 'seven'."],
  ["October", "31 days", "From Latin octo, 'eight'."],
  ["November", "30 days", "From Latin novem, 'nine'."],
  ["December", "31 days", "From Latin decem, 'ten'."],
];

const config: InfoPageConfig = {
  path: "/calendar/months",
  title: "Months of the Year",
  description: "A reference for the twelve months of the Gregorian calendar, their lengths, and the origins of their names.",
  intro: "The Gregorian calendar divides the year into twelve months ranging from 28 to 31 days. Learn how each month got its name and how many days it contains.",
  crumbs: [{ label: "Calendar", href: "/calendar" }, { label: "Months" }],
  sections: months.map(([name, days, note]) => ({ title: name, body: `${days}. ${note}` })),
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return infoMetadata(locale, config);
}

export default function Page() {
  return <InfoPage config={config} />;
}
