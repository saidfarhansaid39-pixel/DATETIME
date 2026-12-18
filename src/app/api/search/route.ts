import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { searchCache } from "@/lib/redis";
import { SearchEntry } from "@prisma/client";

const rateLimit = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || entry.resetAt < now) {
    rateLimit.set(ip, { count: 1, resetAt: now + 10000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count++;
  return true;
}

interface HotCacheEntry {
  data: SearchEntry[];
  ts: number;
}

const hotCache = new Map<string, HotCacheEntry>();
const HOT_TTL = 10_000;

// In-memory popular query counter (fallback when Redis is unavailable)
export const popularQueries = new Map<string, number>();

function trackPopularQuery(q: string) {
  const key = q.toLowerCase().trim();
  popularQueries.set(key, (popularQueries.get(key) || 0) + 1);
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50);

  const cacheHeaders = { "Cache-Control": "public, max-age=60" };

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [], query: q || "" }, { headers: cacheHeaders });
  }

  const hotKey = q.toLowerCase();
  const hot = hotCache.get(hotKey);
  if (hot && Date.now() - hot.ts < HOT_TTL) {
    return NextResponse.json({ results: hot.data, query: q, cached: "hot" }, { headers: cacheHeaders });
  }

  const cached = await searchCache.get(q);
  if (cached) {
    const entries = cached as unknown as SearchEntry[];
    hotCache.set(hotKey, { data: entries, ts: Date.now() });
    return NextResponse.json({ results: entries, query: q, cached: "redis" }, { headers: cacheHeaders });
  }

  let results: SearchEntry[];
  try {
    const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
      `SELECT se.*
       FROM search_entry_fts
       JOIN SearchEntry se ON se.rowid = search_entry_fts.rowid
       WHERE search_entry_fts MATCH ?
       ORDER BY search_entry_fts.rank
       LIMIT ?`,
      q,
      limit * 2
    );

    results = rows.map((r) => ({
      id: r.id as string,
      entityType: r.entityType as string,
      entityId: r.entityId as string,
      name: r.name as string,
      nameLocal: r.nameLocal as string | null,
      context: r.context as string | null,
      tags: r.tags as string,
      rank: r.rank as number,
      popularity: r.popularity as number,
      metadata: r.metadata as string | null,
      createdAt: new Date(r.createdAt as string),
      updatedAt: new Date(r.updatedAt as string),
    }));

    if (results.length === 0) throw new Error("FTS5 empty, falling back");
  } catch {
    try {
      const entries = await prisma.searchEntry.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { context: { contains: q } },
            { tags: { contains: q } },
          ],
        },
        orderBy: [
          { rank: "desc" },
          { popularity: "desc" },
        ],
        take: limit * 2,
      });

      results = entries
        .sort((a, b) => {
          const aStarts = a.name.toLowerCase().startsWith(q.toLowerCase()) ? 0 : 1;
          const bStarts = b.name.toLowerCase().startsWith(q.toLowerCase()) ? 0 : 1;
          return aStarts - bStarts;
        })
        .slice(0, limit);
    } catch (fallbackErr) {
      console.error("Search fallback error:", fallbackErr);
      return NextResponse.json({ results: [], query: q, cached: "error" }, { headers: cacheHeaders });
    }
  }

  await searchCache.set(q, results);
  hotCache.set(hotKey, { data: results, ts: Date.now() });
  await searchCache.trackQuery(q);
  trackPopularQuery(q);

  return NextResponse.json({ results, query: q, cached: "db" }, { headers: cacheHeaders });
}
