"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const categories: Record<string, { units: { label: string; toBase: (v: number) => number; fromBase: (v: number) => number }[] }> = {
  length: {
    units: [
      { label: "Meters", toBase: (v) => v, fromBase: (v) => v },
      { label: "Kilometers", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { label: "Miles", toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { label: "Feet", toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { label: "Inches", toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
      { label: "Centimeters", toBase: (v) => v * 0.01, fromBase: (v) => v / 0.01 },
    ],
  },
  weight: {
    units: [
      { label: "Kilograms", toBase: (v) => v, fromBase: (v) => v },
      { label: "Pounds", toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
      { label: "Ounces", toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
      { label: "Grams", toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
      { label: "Stones", toBase: (v) => v * 6.35029, fromBase: (v) => v / 6.35029 },
    ],
  },
  volume: {
    units: [
      { label: "Liters", toBase: (v) => v, fromBase: (v) => v },
      { label: "Gallons (US)", toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
      { label: "Quarts", toBase: (v) => v * 0.946353, fromBase: (v) => v / 0.946353 },
      { label: "Cups", toBase: (v) => v * 0.236588, fromBase: (v) => v / 0.236588 },
      { label: "Milliliters", toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
    ],
  },
};

export default function ConvertersUnitClient() {
  const t = useTranslations("converters");
  const commonT = useTranslations("common");
  const te = useTranslations("toolExtras");
  const [category, setCategory] = useState("length");
  const [fromUnit, setFromUnit] = useState("Meters");
  const [toUnit, setToUnit] = useState("Feet");
  const [value, setValue] = useState("1");

  const cat = categories[category];
  const from = cat?.units.find((u) => u.label === fromUnit);
  const to = cat?.units.find((u) => u.label === toUnit);

  const result = from && to ? to.fromBase(from.toBase(parseFloat(value) || 0)) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.converters"), href: "/converters" }, { label: t("unit") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{t("unitDesc")}</p>
      <Card>
        <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          <div className="space-y-2">
            <label className="text-sm font-medium">{te("category")}</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.keys(categories).map((c) => (
                  <SelectItem key={c} value={c}>{te(("cat_" + c) as Parameters<typeof te>[0])}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid items-end gap-3 sm:grid-cols-[1fr,auto,1fr] sm:gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("from")}</label>
              <Input type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div className="space-y-0 sm:space-y-2">
              <label className="hidden text-sm font-medium sm:block">&nbsp;</label>
              <Select value={fromUnit} onValueChange={setFromUnit}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cat?.units.map((u) => (
                    <SelectItem key={u.label} value={u.label}>{u.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{t("to")}</label>
              <Select value={toUnit} onValueChange={setToUnit}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cat?.units.map((u) => (
                    <SelectItem key={u.label} value={u.label}>{u.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="rounded-2xl bg-primary/5 border border-primary/10 p-4 text-center sm:p-6">
            <p className="text-sm text-muted-foreground">{te("result")}</p>
            <p className="break-words text-xl font-bold tabular-nums sm:text-3xl">{result.toFixed(6)} {toUnit}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
