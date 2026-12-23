"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function LoanCalculator() {
  const te = useTranslations("toolExtras");
  const [amount, setAmount] = useState("100000");
  const [rate, setRate] = useState("5");
  const [years, setYears] = useState("30");
  const a = parseFloat(amount) || 0;
  const r = (parseFloat(rate) || 0) / 100 / 12;
  const n = (parseFloat(years) || 1) * 12;
  const monthly = a * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) || 0;
  const total = monthly * n;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("loanAmount")}</label>
          <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("interestRate")}</label>
          <Input type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("loanTermYears")}</label>
          <Input type="number" value={years} onChange={(e) => setYears(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4">
        <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
          <p className="text-xs text-muted-foreground sm:text-sm">{te("monthlyPayment")}</p>
          <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">${monthly.toFixed(2)}</p>
        </div>
        <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
          <p className="text-xs text-muted-foreground sm:text-sm">{te("totalPayment")}</p>
          <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">${total.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}

function TipCalculator() {
  const te = useTranslations("toolExtras");
  const [bill, setBill] = useState("50");
  const [tipPercent, setTipPercent] = useState("15");
  const b = parseFloat(bill) || 0;
  const tp = parseFloat(tipPercent) || 0;
  const tip = b * (tp / 100);
  const total = b + tip;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("billAmount")}</label>
          <Input type="number" step="0.01" value={bill} onChange={(e) => setBill(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{te("tipPercentage")}</label>
          <Input type="number" step="1" value={tipPercent} onChange={(e) => setTipPercent(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4">
        <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
          <p className="text-xs text-muted-foreground sm:text-sm">{te("tipAmount")}</p>
          <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">${tip.toFixed(2)}</p>
        </div>
        <div className="min-w-0 rounded-xl bg-primary/5 p-3 text-center sm:p-4">
          <p className="text-xs text-muted-foreground sm:text-sm">{te("total")}</p>
          <p className="break-words text-xl font-bold tabular-nums sm:text-2xl">${total.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}

export default function CalculatorsFinanceClient() {
  const t = useTranslations("calculators");
  const te = useTranslations("toolExtras");
  const commonT = useTranslations("common");

  return (
    <ErrorBoundary type="calculator">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: commonT("nav.calculators"), href: "/calculators" }, { label: t("finance") }]} className="mb-6" />
      <p className="text-lg text-muted-foreground mb-8">{t("financeDesc")}</p>
      <Card>
        <CardContent className="p-4 sm:p-8">
          <Tabs defaultValue="loan">
            <TabsList className="mb-4 grid w-full grid-cols-2 sm:mb-6 sm:inline-flex sm:w-auto">
              <TabsTrigger value="loan">{t("loanCalculator")}</TabsTrigger>
              <TabsTrigger value="tip">{t("tipCalculator")}</TabsTrigger>
            </TabsList>
            <TabsContent value="loan"><LoanCalculator /></TabsContent>
            <TabsContent value="tip"><TipCalculator /></TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
    </ErrorBoundary>
  );
}
