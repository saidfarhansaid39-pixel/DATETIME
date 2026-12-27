import { NextResponse } from "next/server";
import { searchCache } from "@/lib/redis";
import { popularQueries } from "@/app/api/search/search-state";

export async function GET() {
  const fromRedis = await searchCache.getPopularQueries();
  if (fromRedis.length > 0) {
    return NextResponse.json({ queries: fromRedis }, {
      headers: { "Cache-Control": "public, max-age=120" },
    });
  }

  const sorted = [...popularQueries.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([q]) => q);

  return NextResponse.json({ queries: sorted }, {
    headers: { "Cache-Control": "public, max-age=120" },
  });
}