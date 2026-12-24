"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const scales = [
  { id: "celsius", labelKey: "celsius", toKelvin: (v: number) => v + 273.15, fromKelvin: (v: number) => v - 273.15 },
  { id: "fahrenheit", labelKey: "fahrenheit", toKelvin: (v: number) => (v - 32) * 5 / 9 + 273.15, fromKelvin: (v: number) => (v - 273.15) * 9 / 5 + 32 },
  { id: "kelvin", labelKey: "kelvin", toKelvin: (v: number) => v, fromKelvin: (v: number) => v },
];

export default function ConvertersTemperatureClient() {
  const t = useTranslations("converters");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [fromScale, setFromScale] = useState("celsius");
  const [value, setValue] = useState("25");

  const from = scales.find((s) => s.id === fromScale)!;
  const kelvin = from.toKelvin(parseFloat(value) || 0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.converters"), href: "/converters" }, { label: t("temperature") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{t("temperatureDesc")}</p>
      <Card>
        <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("value")}</label>
              <Input type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{te("scale")}</label>
              <Select value={fromScale} onValueChange={setFromScale}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {scales.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{te(s.labelKey as Parameters<typeof te>[0])}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3 sm:gap-4">
            {scales.map((scale) => (
              <div key={scale.id} className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
                <p className="text-xs text-muted-foreground sm:text-sm">{te(scale.labelKey as Parameters<typeof te>[0])}</p>
                <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">{scale.fromKelvin(kelvin).toFixed(2)}°</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
