import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAlternates ,  getRobotsForLocalePath } from "@/lib/seo-helpers";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { BreadcrumbJsonLd } from "@/components/shared/breadcrumb-jsonld";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Timer, Hourglass, AlarmClock } from "lucide-react";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  return {
    title: t("timersTitle"),
    description: t("timersDesc"),
    alternates: getAlternates(locale, "/timers"),
    robots: getRobotsForLocalePath(locale, "/timers"),
  };
}

export default async function TimersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const common = await getTranslations({ locale, namespace: "common" });
  const t = await getTranslations({ locale, namespace: "toolExtras" });
  const items = [
    { href: "/timers/stopwatch", title: t("stopwatchTitle"), desc: t("stopwatchDesc"), icon: Timer },
    { href: "/timers/timer", title: t("timerTitle"), desc: t("timerDesc"), icon: Hourglass },
    { href: "/timers/countdown", title: t("countdownTitle"), desc: t("countdownLead"), icon: AlarmClock },
    { href: "/timers/themed", title: t("themedTimersTitle"), desc: t("themedTimersDesc"), icon: AlarmClock },
    { href: "/timers/new-year", title: t("newYearCountdownTitle"), desc: t("newYearCountdownDesc"), icon: AlarmClock },
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <BreadcrumbJsonLd items={[{ label: common("nav.home"), href: "/" }, { label: common("nav.timers") }]} />
      <Breadcrumbs items={[{ label: common("nav.timers") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-3">{t("timersTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-8">{t("timersDesc")}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card className="h-full hover:border-primary/20 hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <Icon className="h-8 w-8 text-primary mb-3" />
                  <h2 className="text-lg font-semibold leading-tight tracking-tight mb-1">{item.title}</h2>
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
