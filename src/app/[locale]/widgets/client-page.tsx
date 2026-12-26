"use client";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";

const cities = [
  { slug: "london", name: "London" }, { slug: "new-york", name: "New York" }, { slug: "tokyo", name: "Tokyo" },
  { slug: "paris", name: "Paris" }, { slug: "dubai", name: "Dubai" }, { slug: "singapore", name: "Singapore" },
  { slug: "sydney", name: "Sydney" }, { slug: "casablanca", name: "Casablanca" },
];

function Code({ value }: { value: string }) {
  const t = useTranslations("toolExtras");
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="mt-3">
      <pre className="max-w-full overflow-x-auto rounded-lg bg-muted p-3 text-xs"><code>{value}</code></pre>
      <Button size="sm" variant="outline" className="mt-2" onClick={copy}>{copied ? t("copiedCode") : t("copyCode")}</Button>
    </div>
  );
}

export default function Client() {
  const t = useTranslations("toolExtras");
  const commonT = useTranslations("common");
  const [origin, setOrigin] = useState("");
  const [city, setCity] = useState("london");
  const [target, setTarget] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); });
  const [label, setLabel] = useState("My event");
  const base = origin.trim() || "https://timedate.online";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.widgets") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("widgetsTitle")}</h1>
      <p className="text-muted-foreground mb-8 max-w-2xl">{t("widgetsIntro")}</p>
      <Card className="mb-6 min-w-0">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-lg font-semibold leading-tight tracking-tight mb-1">{t("yourWebsiteAddress")}</h2>
          <CardDescription className="mb-3">{t("optionalAbsoluteUrl")}</CardDescription>
          <Input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="https://example.com" />
        </CardContent>
      </Card>
      <div className="grid gap-5 md:grid-cols-2 min-w-0">
        <Card className="min-w-0">
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold leading-tight tracking-tight mb-1">{t("clockEmbed")}</h2>
            <CardDescription className="mb-3">{t("showsCurrentTimeInSelectedCity")}</CardDescription>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <Code value={`<iframe src="${base}/api/widgets/clock/${city}" width="320" height="160" frameborder="0" title="${city} clock"></iframe>`} />
            <div className="mt-3 border rounded-lg overflow-hidden"><iframe src={`/api/widgets/clock/${city}`} title={t("clockPreview")} className="w-full h-40" /></div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold leading-tight tracking-tight mb-1">{t("countdownEmbed")}</h2>
            <CardDescription className="mb-3">{t("countsDownToAnyDate")}</CardDescription>
            <div className="space-y-2">
              <Input type="date" value={target} onChange={(e) => setTarget(e.target.value)} />
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("eventLabel")} />
            </div>
            <Code value={`<iframe src="${base}/api/widgets/countdown?target=${target}&label=${encodeURIComponent(label)}" width="320" height="180" frameborder="0" title="${t("countdown")}"></iframe>`} />
            <div className="mt-3 border rounded-lg overflow-hidden"><iframe src={`/api/widgets/countdown?target=${target}&label=${encodeURIComponent(label)}`} title={t("countdownPreview")} className="w-full h-44" /></div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold leading-tight tracking-tight mb-1">{t("weatherWidget")}</h2>
            <CardDescription className="mb-3">{t("showsCurrentWeatherForSelectedCity")}</CardDescription>
            <Code value={`<iframe src="${base}/api/widgets/weather/${city}" width="320" height="180" frameborder="0" title="${city} weather"></iframe>`} />
            <div className="mt-3 border rounded-lg overflow-hidden"><iframe src={`/api/widgets/weather/${city}`} title={t("weatherPreview")} className="w-full h-44" /></div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardContent className="p-4 sm:p-6">
            <h2 className="text-lg font-semibold leading-tight tracking-tight mb-1">{t("worldClockWidget")}</h2>
            <CardDescription className="mb-3">{t("compactClockNoCity")}</CardDescription>
            <Code value={`<iframe src="${base}/api/widgets/clock" width="320" height="160" frameborder="0" title="${t("worldClock")}"></iframe>`} />
          </CardContent>
        </Card>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/widgets/embed" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{t("embeddableWidgetsGuide")}</Link>
        <Link href="/api-docs" className="text-sm px-3 py-1.5 rounded-lg border border-border hover:bg-accent">{t("freeApiDocs")}</Link>
      </div>
    </div>
  );
}
