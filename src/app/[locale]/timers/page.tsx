import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Timer, Hourglass, AlarmClock } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Timers & Countdowns",
    description: "Online stopwatch, timer, and countdown tools. Track time, set alarms, and count down to any date.",
    alternates: getAlternates(locale, "/timers"),
  };
}

export default async function TimersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const items = [
    { href: "/timers/stopwatch", title: "Stopwatch", desc: "Measure elapsed time with laps.", icon: Timer },
    { href: "/timers/timer", title: "Timer", desc: "Set a countdown timer with an alarm.", icon: Hourglass },
    { href: "/timers/countdown", title: "Countdown to Any Date", desc: "Create a countdown to any future date and time.", icon: AlarmClock },
    { href: "/timers/themed", title: "Themed Countdowns", desc: "Countdowns to New Year, Christmas and more.", icon: AlarmClock },
    { href: "/timers/new-year", title: "New Year Countdown", desc: "See who celebrates the New Year first, time zone by time zone.", icon: AlarmClock },
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: "Timers" }]} />
      <Breadcrumbs items={[{ label: "Timers" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-3">Timers & Countdowns</h1>
      <p className="text-lg text-muted-foreground mb-8">Track time with a stopwatch, timer, or custom countdown.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <Icon className="h-8 w-8 text-primary mb-3" />
                  <CardTitle className="text-lg mb-1">{item.title}</CardTitle>
                  <CardDescription>{item.desc}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
