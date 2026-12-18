import { prisma } from "@/lib/prisma";

const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const MIN_FULL_CACHE_SIZE = 20;

export interface ExchangeRateResult {
  base: string;
  target: string;
  rate: number;
}

type RateMap = Record<string, number>;

function sanitizeRates(base: string, raw: unknown): RateMap | null {
  if (!raw || typeof raw !== "object") return null;
  const entries = Object.entries(raw as Record<string, unknown>).filter(
    ([code, value]) =>
      /^[A-Z]{3}$/.test(code) &&
      typeof value === "number" &&
      Number.isFinite(value) &&
      value > 0
  );
  if (entries.length === 0) return null;
  const rates: RateMap = Object.fromEntries(entries) as RateMap;
  rates[base] = 1;
  return rates;
}

async function fetchOpenErApi(base: string): Promise<RateMap | null> {
  const res = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 900 },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.result !== "success") return null;
  return sanitizeRates(base, data.rates);
}

async function fetchFrankfurter(base: string): Promise<RateMap | null> {
  const res = await fetch(`https://api.frankfurter.dev/v1/latest?base=${base}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 900 },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return sanitizeRates(base, data?.rates);
}

async function fetchExchangeRateApiKey(base: string): Promise<RateMap | null> {
  const apiKey = process.env.EXCHANGE_RATE_API_KEY;
  if (!apiKey) return null;
  const res = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/${base}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: 900 },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (data?.result !== "success") return null;
  return sanitizeRates(base, data.conversion_rates);
}

async function fetchLiveRates(base: string): Promise<RateMap | null> {
  const providers = [fetchOpenErApi, fetchExchangeRateApiKey, fetchFrankfurter];
  for (const provider of providers) {
    try {
      const rates = await provider(base);
      if (rates) return rates;
    } catch {
      // try the next provider
    }
  }
  return null;
}

async function persistRates(base: string, entries: [string, number][]): Promise<void> {
  if (entries.length === 0) return;
  try {
    await prisma.$transaction(
      entries.map(([targetCode, rate]) =>
        prisma.exchangeRate.upsert({
          where: { baseCode_targetCode: { baseCode: base, targetCode } },
          update: { rate },
          create: { baseCode: base, targetCode, rate },
        })
      )
    );
  } catch {
    // Rate caching is best-effort; live rates are still returned to the caller.
  }
}

export async function getExchangeRate(baseCode: string, targetCode: string): Promise<ExchangeRateResult | null> {
  const normalizedBase = baseCode.toUpperCase();
  const normalizedTarget = targetCode.toUpperCase();

  if (!/^[A-Z]{3}$/.test(normalizedBase) || !/^[A-Z]{3}$/.test(normalizedTarget)) return null;
  if (normalizedBase === normalizedTarget) {
    return { base: normalizedBase, target: normalizedTarget, rate: 1 };
  }

  let cached: { rate: number; lastUpdated: Date } | null = null;
  try {
    cached = await prisma.exchangeRate.findUnique({
      where: { baseCode_targetCode: { baseCode: normalizedBase, targetCode: normalizedTarget } },
      select: { rate: true, lastUpdated: true },
    });
  } catch {
    cached = null;
  }

  if (cached && Date.now() - cached.lastUpdated.getTime() < CACHE_TTL_MS) {
    return { base: normalizedBase, target: normalizedTarget, rate: cached.rate };
  }

  const rates = await getRatesForBase(normalizedBase);
  const found = rates.find((r) => r.target === normalizedTarget);
  if (found) return found;

  return cached ? { base: normalizedBase, target: normalizedTarget, rate: cached.rate } : null;
}

export async function getRatesForBase(baseCode: string): Promise<ExchangeRateResult[]> {
  const normalizedBase = baseCode.toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalizedBase)) return [];

  let cached: { targetCode: string; rate: number; lastUpdated: Date }[] = [];
  try {
    cached = await prisma.exchangeRate.findMany({
      where: { baseCode: normalizedBase },
      select: { targetCode: true, rate: true, lastUpdated: true },
    });
  } catch {
    cached = [];
  }

  const now = Date.now();
  const freshCached = cached.filter((r) => now - r.lastUpdated.getTime() < CACHE_TTL_MS);
  if (freshCached.length >= MIN_FULL_CACHE_SIZE) {
    return freshCached.map((r) => ({ base: normalizedBase, target: r.targetCode, rate: r.rate }));
  }

  const live = await fetchLiveRates(normalizedBase);
  if (live) {
    const entries = Object.entries(live).filter(
      ([targetCode]) => targetCode !== normalizedBase
    );
    await persistRates(normalizedBase, entries);
    return entries.map(([targetCode, rate]) => ({ base: normalizedBase, target: targetCode, rate }));
  }

  // Fall back to any cached rates (even stale) when every provider is unavailable.
  return cached.map((r) => ({ base: normalizedBase, target: r.targetCode, rate: r.rate }));
}
