"use client";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const cities = [
  { slug: "london", name: "London" }, { slug: "new-york", name: "New York" }, { slug: "tokyo", name: "Tokyo" },
  { slug: "paris", name: "Paris" }, { slug: "dubai", name: "Dubai" }, { slug: "singapore", name: "Singapore" },
  { slug: "sydney", name: "Sydney" }, { slug: "casablanca", name: "Casablanca" },
];

function Code({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard unavailable */ }
  };
  return (
    <div className="mt-3">
      <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-xs"><code>{value}</code></pre>
      <Button size="sm" variant="outline" className="mt-2" onClick={copy}>{copied ? "Copied!" : "Copy code"}</Button>
    </div>
  );
}

export default function Client() {
  const [origin, setOrigin] = useState("");
  const [city, setCity] = useState("london");
  const [target, setTarget] = useState(() => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); });
  const [label, setLabel] = useState("My event");
  const base = origin.trim() || "https://datetimefrom.com";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Widgets" }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">Free Widgets for Your Site</h1>
      <p className="text-muted-foreground mb-8 max-w-2xl">Embed a live clock, countdown, or weather widget on any website with one line of HTML. Widgets are hosted by datetimefrom.com, so there is nothing to install.</p>
      <Card className="mb-6">
        <CardContent className="p-6">
          <CardTitle className="text-lg mb-1">Your website address</CardTitle>
          <CardDescription className="mb-3">Optional — used to generate an absolute embed URL.</CardDescription>
          <Input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="https://example.com" />
        </CardContent>
      </Card>
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-1">Live clock widget</CardTitle>
            <CardDescription className="mb-3">Shows the current time in the selected city.</CardDescription>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
              {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <Code value={`<iframe src="${base}/api/widgets/clock/${city}" width="320" height="160" frameborder="0" title="${city} clock"></iframe>`} />
            <div className="mt-3 border rounded-lg overflow-hidden"><iframe src={`/api/widgets/clock/${city}`} title="Clock preview" className="w-full h-40" /></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-1">Countdown widget</CardTitle>
            <CardDescription className="mb-3">Counts down to any date you choose.</CardDescription>
            <div className="space-y-2">
              <Input type="date" value={target} onChange={(e) => setTarget(e.target.value)} />
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Event label" />
            </div>
            <Code value={`<iframe src="${base}/api/widgets/countdown?target=${target}&label=${encodeURIComponent(label)}" width="320" height="180" frameborder="0" title="Countdown"></iframe>`} />
            <div className="mt-3 border rounded-lg overflow-hidden"><iframe src={`/api/widgets/countdown?target=${target}&label=${encodeURIComponent(label)}`} title="Countdown preview" className="w-full h-44" /></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-1">Weather widget</CardTitle>
            <CardDescription className="mb-3">Shows current weather for the selected city.</CardDescription>
            <Code value={`<iframe src="${base}/api/widgets/weather/${city}" width="320" height="180" frameborder="0" title="${city} weather"></iframe>`} />
            <div className="mt-3 border rounded-lg overflow-hidden"><iframe src={`/api/widgets/weather/${city}`} title="Weather preview" className="w-full h-44" /></div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <CardTitle className="text-lg mb-1">World clock widget</CardTitle>
            <CardDescription className="mb-3">A compact clock with no city label.</CardDescription>
            <Code value={`<iframe src="${base}/api/widgets/clock" width="320" height="160" frameborder="0" title="World clock"></iframe>`} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
