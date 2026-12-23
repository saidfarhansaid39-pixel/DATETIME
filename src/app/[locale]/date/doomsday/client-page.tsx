"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const doom: Record<number, number> = { 1: 3, 2: 28, 3: 7, 4: 4, 5: 9, 6: 6, 7: 11, 8: 8, 9: 5, 10: 10, 11: 7, 12: 12 };
function weekday(y: number, m: number, d: number) {
  const century = Math.floor(y / 100);
  const yy = y % 100;
  const anchor = (5 * (century % 4) + 2) % 7;
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const doomsday = (anchor + yy + Math.floor(yy / 4)) % 7;
  let ref = doom[m];
  if (m === 1 && leap) ref = 4;
  if (m === 2 && leap) ref = 29;
  return names[(doomsday + ((d - ref) % 7) + 7) % 7];
}

export default function Client() {
  const t = useTranslations("date");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [y, m, d] = date.split("-").map(Number);
  const result = y && m && d ? weekday(y, m, d) : "-";
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.date"), href: "/date" }, { label: t("doomsday") }]} className="mb-6" />
      <h1 className="text-3xl sm:text-4xl font-bold mb-4">{t("doomsday")}</h1>
      <p className="text-muted-foreground mb-8">{t("doomsdayDesc")}</p>
      <Card>
        <CardContent className="p-6 space-y-4">
          <label className="text-sm block">{te("date")}<Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <div className="rounded-xl bg-primary/5 border p-6 text-center">
            <p className="text-sm text-muted-foreground">{te("weekday")}</p>
            <p className="text-3xl font-bold">{result}</p>
          </div>
          <p className="text-xs text-muted-foreground">{te("doomsdayNote")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
