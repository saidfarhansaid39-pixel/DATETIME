"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

const BASE = "https://timedate.online";

const WIDGETS = [
  { key: "clockEmbed", kind: "clock" },
  { key: "countdownEmbed", kind: "countdown" },
  { key: "weatherEmbed", kind: "weather" },
] as const;

export default function EmbedWidgetsClient() {
  const t = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const [copied, setCopied] = useState<string | null>(null);
  const items = [
    { key: "clockEmbed" as const, src: `${BASE}/api/widgets/clock?tz=UTC`, snippet: `<iframe src="${BASE}/api/widgets/clock?tz=UTC" width="320" height="220" style="border:0" title="${t("liveClock") || "Live clock"}"></iframe>` },
    { key: "countdownEmbed" as const, src: `${BASE}/api/widgets/countdown?target=2027-01-01&label=New%20Year`, snippet: `<iframe src="${BASE}/api/widgets/countdown?target=2027-01-01&label=New%20Year" width="320" height="220" style="border:0" title="${t("countdown") || "Countdown"}"></iframe>` },
    { key: "weatherEmbed" as const, src: `${BASE}/api/widgets/weather/london`, snippet: `<iframe src="${BASE}/api/widgets/weather/london" width="320" height="220" style="border:0" title="${t("weatherInLondon") || "Weather in London"}"></iframe>` },
  ];

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.widgets"), href: "/widgets" }, { label: t("embedTitle") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("embedTitle")}</h1>
      <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{t("embedDesc")}</p>

      <div className="grid gap-6 md:grid-cols-2">
        {items.map((w) => (
          <Card key={w.key}>
            <CardContent className="p-5">
              <h2 className="text-lg font-semibold leading-tight tracking-tight mb-4">{t(w.key)}</h2>
              <div className="rounded-xl border border-border bg-muted/30 p-2 mb-4">
                <iframe src={w.src} title={t(w.key)} className="w-full h-[200px] border-0 rounded-lg" loading="lazy" />
              </div>
              <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs leading-relaxed">{w.snippet}</pre>
              <Button size="sm" className="mt-3" onClick={() => copy(w.key, w.snippet)}>
                {copied === w.key ? t("copied") : t("copy")}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/api-docs" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{t("apiDocsTitle")} →</Link>
        <Link href="/widgets" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{commonT("nav.widgets")} →</Link>
      </div>
    </div>
  );
}
