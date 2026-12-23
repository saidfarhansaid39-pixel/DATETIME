"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, useEffect, useMemo } from "react";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "@/components/charts/lazy-recharts";
import { getCurrencyName, getCurrencySymbol } from "@/lib/currency-meta";
import { getDefaultCurrency } from "@/lib/market-format";

const DEFAULT_POPULAR_PAIRS: [string, string][] = [
  ["USD", "EUR"],
  ["USD", "GBP"],
  ["USD", "JPY"],
  ["EUR", "GBP"],
  ["EUR", "USD"],
  ["GBP", "USD"],
];

type RatesResponse = {
  base: string;
  rates: { base: string; target: string; rate: number }[];
  updatedAt: string;
};

type Props = {
  initialRates: Record<string, number>;
  initialCodes: string[];
  initialUpdatedAt: string;
};

export default function ConvertersCurrencyClient({ initialRates, initialCodes, initialUpdatedAt }: Props) {
  const t = useTranslations("converters");
  const commonT = useTranslations("common");
  const locale = useLocale();
  const marketCurrency = getDefaultCurrency(locale);
  const defaultFrom = initialCodes.includes(marketCurrency) ? marketCurrency : (initialCodes.includes("USD") ? "USD" : (initialCodes[0] ?? "USD"));
  const defaultTo = initialCodes.includes(defaultFrom === "USD" ? "EUR" : "USD") ? (defaultFrom === "USD" ? "EUR" : "USD") : (initialCodes.find((c) => c !== defaultFrom) ?? "EUR");
  const [fromCurrency, setFromCurrency] = useState(defaultFrom);
  const [toCurrency, setToCurrency] = useState(defaultTo);
  const [amount, setAmount] = useState("100");
  const [rates, setRates] = useState<Record<string, number> | null>(initialRates);
  const [currencyCodes, setCurrencyCodes] = useState<string[]>(initialCodes);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string | null>(initialUpdatedAt);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/exchange/rates?base=USD", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: RatesResponse) => {
        if (cancelled) return;
        const rateMap: Record<string, number> = {};
        const base = (data.base || "USD").toUpperCase();
        rateMap[base] = 1;
        for (const item of data.rates || []) {
          if (item?.target && typeof item.rate === "number" && Number.isFinite(item.rate)) {
            rateMap[item.target.toUpperCase()] = item.rate;
          }
        }
        const codes = Array.from(new Set([base, ...Object.keys(rateMap)])).sort();
        setRates(rateMap);
        setCurrencyCodes(codes.length > 0 ? codes : [base]);
        setLastUpdate(data.updatedAt || null);
        setFromCurrency((prev) => (rateMap[prev] ? prev : base));
        setToCurrency((prev) => {
          if (rateMap[prev]) return prev;
          if (rateMap.EUR) return "EUR";
          return codes.find((c) => c !== base) || base;
        });
      })
      .catch(() => {
        if (cancelled) return;
        setRates({ USD: 1, EUR: 1 });
        setCurrencyCodes(["EUR", "USD"]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fromRate = rates?.[fromCurrency] ?? 1;
  const toRate = rates?.[toCurrency] ?? 1;
  const result = (parseFloat(amount) || 0) * (toRate / fromRate);
  const fromSym = getCurrencySymbol(fromCurrency);
  const toSym = getCurrencySymbol(toCurrency);

  const chartData = rates
    ? [
        { name: fromCurrency, rate: fromRate },
        { name: toCurrency, rate: toRate },
      ]
    : [];

  const popularPairs = useMemo(() => {
    if (!rates) return DEFAULT_POPULAR_PAIRS;
    const filtered = DEFAULT_POPULAR_PAIRS.filter(([from, to]) => rates[from] && rates[to]);
    if (filtered.length >= 4) return filtered;
    const fallback: [string, string][] = [];
    for (const to of ["EUR", "GBP", "JPY", "CAD", "AUD", "CHF"]) {
      if (rates.USD && rates[to] && to !== "USD") fallback.push(["USD", to]);
      if (fallback.length >= 6) break;
    }
    if (fallback.length > 0) return fallback;
    const codes = Object.keys(rates);
    return DEFAULT_POPULAR_PAIRS.filter(([from, to]) => codes.includes(from) && codes.includes(to));
  }, [rates]);

  if (loading) {
    return (
      <ErrorBoundary type="converter">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Breadcrumbs items={[{ label: commonT("nav.converters"), href: "/converters" }, { label: t("currency") }]} className="mb-6" />
          <p className="text-lg text-muted-foreground mb-8">{t("convertCurrencies")}</p>
          <Card><CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-20 w-full" /></CardContent></Card>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary type="converter">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Breadcrumbs items={[{ label: commonT("nav.converters"), href: "/converters" }, { label: t("currency") }]} className="mb-6" />
        <p className="text-lg text-muted-foreground mb-8">{t("convertCurrencies")}</p>

        <Card>
          <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("amount")}</label>
                <Input type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("from")}</label>
                <Select value={fromCurrency} onValueChange={setFromCurrency}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {currencyCodes.map((code) => (
                      <SelectItem key={code} value={code}>
                        {getCurrencySymbol(code)} {code} — {getCurrencyName(code)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("to")}</label>
                <Select value={toCurrency} onValueChange={setToCurrency}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {currencyCodes.map((code) => (
                      <SelectItem key={code} value={code}>
                        {getCurrencySymbol(code)} {code} — {getCurrencyName(code)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-2xl bg-primary/5 border border-primary/10 p-4 text-center sm:p-6">
              <p className="break-words text-sm text-muted-foreground">
                {fromSym}{parseFloat(amount) || 0} {fromCurrency}
              </p>
              <p className="break-words text-2xl font-bold leading-tight tabular-nums sm:text-4xl">
                {toSym}{result.toFixed(2)} {toCurrency}
              </p>
              <p className="mt-1 break-words text-sm text-muted-foreground">
                1 {fromCurrency} = {(toRate / fromRate).toFixed(4)} {toCurrency}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>{t("rateComparison")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="rate" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>{t("popularPairs")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {popularPairs.map(([from, to]) => {
                const fRate = rates?.[from] ?? 1;
                const tRate = rates?.[to] ?? 1;
                const pairRate = tRate / fRate;
                return (
                  <div key={`${from}-${to}`} className="rounded-xl border bg-card p-3 text-center">
                    <p className="text-sm font-medium">{from}/{to}</p>
                    <p className="text-lg font-bold">{pairRate.toFixed(4)}</p>
                    <p className="text-xs text-muted-foreground">1 {from}</p>
                  </div>
                );
              })}
            </div>
            {lastUpdate && (
              <p className="text-xs text-muted-foreground mt-4">{t("lastUpdated")}: {new Date(lastUpdate).toLocaleString()}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  );
}
