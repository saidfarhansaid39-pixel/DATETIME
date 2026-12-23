import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { timezones } from "@/lib/data";

const MAJOR_CITIES = [
  { name: "New York", timezone: "America/New_York", slug: "new-york" },
  { name: "London", timezone: "Europe/London", slug: "london" },
  { name: "Tokyo", timezone: "Asia/Tokyo", slug: "tokyo" },
  { name: "Dubai", timezone: "Asia/Dubai", slug: "dubai" },
  { name: "Sydney", timezone: "Australia/Sydney", slug: "sydney" },
] as const;

interface Props {
  cityName: string;
  cityTimezone: string;
  citySlug: string;
  title?: string;
  diffFromLabel?: string;
  sameTimeLabel?: string;
  aheadLabel?: string;
  behindLabel?: string;
}

export function TimeComparison({ cityName, cityTimezone: tzName, citySlug, title = "Compare Time", diffFromLabel = "Time difference from {city}", sameTimeLabel = "Same time", aheadLabel = "Ahead", behindLabel = "Behind" }: Props) {
  const localTz = timezones.find((tz) => tz.name === tzName);
  if (!localTz) return null;

  const comparisons = MAJOR_CITIES.map((mc) => {
    const tz = timezones.find((tz) => tz.name === mc.timezone);
    const diffMinutes = tz ? tz.offsetMinutes - localTz.offsetMinutes : 0;
    const diffHours = diffMinutes / 60;
    let label: string;
    if (diffHours === 0) {
      label = sameTimeLabel;
    } else {
      const abs = Math.abs(diffHours);
      const hr = Math.floor(abs);
      const min = Math.round((abs - hr) * 60);
      const prefix = diffHours > 0 ? aheadLabel : behindLabel;
      label = min > 0 ? `${prefix}: ${hr}h ${min}m` : `${prefix}: ${hr}h`;
    }
    return { ...mc, label, tzAbbr: tz?.abbreviation || "" };
  });

  return (
    <Card>
      <CardContent className="p-5">
        <h3 className="font-semibold mb-3">{title}</h3>
        <p className="text-xs text-muted-foreground mb-3">
          {diffFromLabel.replace("{city}", cityName)}
        </p>
        <div className="space-y-2">
          {comparisons.map((mc) => (
            <Link
              key={mc.slug}
              href={`/time/city/${mc.slug}`}
              className="flex items-center justify-between text-sm p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="font-medium">{mc.name}</span>
                {mc.tzAbbr && (
                  <span className="text-xs text-muted-foreground">({mc.tzAbbr})</span>
                )}
              </div>
              <span className={`text-xs font-medium ${mc.label === sameTimeLabel ? "text-muted-foreground" : ""}`}>
                {mc.label}
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t">
          <Link
            href="/time/timezone-converter"
            className="text-xs text-primary hover:underline"
          >
            Compare any two cities →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
