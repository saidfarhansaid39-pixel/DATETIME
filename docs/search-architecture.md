# Global Search System — Architecture Design

## 1. Overview

Production-grade global search for a 65k+ city utility platform. Targets `<200ms` autocomplete, fuzzy typo tolerance, ranked results across 5 entity types, and 50k+ concurrent users.

---

## 2. Search Index: PostgreSQL Full-Text + Trigram

### 2.1 Database Schema (new `SearchEntry` materialized model)

```prisma
model SearchEntry {
  id        String   @id @default(cuid())
  entityType String  // "city" | "country" | "timezone" | "calculator" | "holiday"
  entityId  String   // slug or id of the source record
  name      String   // display name
  nameLocal String?  // native/localized name
  context   String?  // parent context (e.g. country name for a city, country name for a holiday)
  tags      String[] // additional searchable tokens (e.g. country code, abbreviations)
  rank      Int      // base rank (cities=1000, countries=800, timezones=500, calculators=300, holidays=200)
  popularity Int     @default(0) // incremented on each search click-through
  metadata  Json?    // extra payload (slug, href, icon, etc.)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([name, entityType])
  @@index([entityType, rank])
  @@index([popularity])
}
```

### 2.2 Indexing Strategy

```sql
-- GIN trigram index for fuzzy LIKE matching
CREATE INDEX IF NOT EXISTS idx_search_name_trgm
  ON "SearchEntry"
  USING gin ("name" gin_trgm_ops);

-- GIN trigram on context (country names, parent regions)
CREATE INDEX IF NOT EXISTS idx_search_context_trgm
  ON "SearchEntry"
  USING gin ("context" gin_trgm_ops);

-- GIN array index on tags
CREATE INDEX IF NOT EXISTS idx_search_tags
  ON "SearchEntry"
  USING gin ("tags");

-- Composite B-tree for ranked + filtered queries
CREATE INDEX IF NOT EXISTS idx_search_entity_rank
  ON "SearchEntry" ("entityType", "rank" DESC);

-- Partial index for popular entities (recent searches fallback)
CREATE INDEX IF NOT EXISTS idx_search_popular
  ON "SearchEntry" ("popularity" DESC, "rank" DESC)
  WHERE "popularity" > 0;
```

Trigram extension must be enabled: `CREATE EXTENSION IF NOT EXISTS pg_trgm;`

### 2.3 Query Strategy

```sql
-- Primary query: fuzzy match via trigram similarity
SELECT *, similarity(name, $query) AS sim
FROM "SearchEntry"
WHERE name % $query                           -- trigram threshold match
   OR name ILIKE '%' || $query || '%'         -- substring fallback
   OR context % $query
   OR $query = ANY(tags)
ORDER BY
  CASE WHEN name ILIKE $query || '%' THEN 0   -- prefix match (highest)
       WHEN name ILIKE '%' || $query || '%' THEN 1
       ELSE 2
  END,
  rank DESC,
  similarity(name, $query) DESC,
  popularity DESC
LIMIT $limit;
```

---

## 3. Caching Strategy (3-layer, critical for <200ms)

### 3.1 Layer 1: Redis (primary cache)

| Cache | Key Pattern | TTL | Size |
|-------|-----------|-----|------|
| Autocomplete results | `search:ac:{normalizedQuery}` | 60s | ~2KB per query |
| Popular queries list | `search:popular:top100` | 300s | ~5KB |
| Recent user searches | `search:recent:{userId}` | 86400s (24h) | ~1KB per user |

```typescript
// Redis cache client (src/lib/redis.ts)
import { Redis } from "@upstash/redis"; // or ioredis

export const searchCache = {
  async get(q: string): Promise<SearchResult[] | null> {
    const key = `search:ac:${normalizeQuery(q)}`;
    const cached = await redis.get(key);
    return cached ? JSON.parse(cached) : null;
  },
  async set(q: string, results: SearchResult[]): Promise<void> {
    const key = `search:ac:${normalizeQuery(q)}`;
    await redis.setex(key, 60, JSON.stringify(results));
  },
  // Increment popular search score
  async trackQuery(q: string): Promise<void> {
    await redis.zincrby("search:popular:queries", 1, normalizeQuery(q));
  },
  async getPopularQueries(): Promise<string[]> {
    return redis.zrevrange("search:popular:queries", 0, 99);
  },
};
```

### 3.2 Layer 2: In-Memory LRU (server-side hot cache)

For the most popular ~200 queries (frequently repeated in rapid session):

```typescript
// src/lib/search-cache.ts
import { LRUCache } from "lru-cache";

const hotCache = new LRUCache<string, SearchResult[]>({
  max: 200,
  ttl: 10_000, // 10 seconds — absorbs traffic spikes
});
```

### 3.3 Layer 3: Client-Side localStorage (recent + popular)

```typescript
// Storage keys
const RECENT_KEY = "search:recent";
const POPULAR_KEY = "search:popular";

// Recent: last 10 searches, deduplicated
function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
}

function addRecentSearch(q: string): void {
  const recent = [q, ...getRecentSearches().filter(s => s !== q)].slice(0, 10);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
}

// Popular: fetched from /api/search/popular, cached 5 min
let popularCache: { data: string[]; ts: number } | null = null;
async function getPopularSearches(): Promise<string[]> {
  if (popularCache && Date.now() - popularCache.ts < 300_000) {
    return popularCache.data;
  }
  const res = await fetch("/api/search/popular");
  const data = await res.json();
  popularCache = { data: data.queries, ts: Date.now() };
  return data.queries;
}
```

### 3.4 Cache Hit Flow

```
User types "lon"
  → Client-side debounce (150ms)
  → Check localStorage (recent/popular)
  → POST /api/search?q=lon
    → Check LRU hot cache (10s)
      → MISS → Check Redis (60s)
        → MISS → Query PostgreSQL (trigram + ranking)
          → Write Redis
          → Write LRU
        → HIT → Return
      → HIT → Return
  → Client highlights matches, renders dropdown
```

---

## 4. API Design

### 4.1 `GET /api/search`

```typescript
// src/app/api/search/route.ts

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  const limit = Math.min(Number(req.nextUrl.searchParams.get("limit")) || 10, 50);

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [], query: q });
  }

  // 1. Check hot cache (LRU)
  const hot = hotCache.get(q);
  if (hot) return NextResponse.json({ results: hot, query: q, cached: "hot" });

  // 2. Check Redis
  const cached = await searchCache.get(q);
  if (cached) {
    hotCache.set(q, cached);
    return NextResponse.json({ results: cached, query: q, cached: "redis" });
  }

  // 3. Query PostgreSQL
  const results = await searchPostgres(q, limit);

  // 4. Write caches
  await searchCache.set(q, results);
  hotCache.set(q, results);

  return NextResponse.json({ results, query: q, cached: "db" });
}
```

### 4.2 `GET /api/search/popular`

```typescript
// src/app/api/search/popular/route.ts
// Returns top 20 search queries from Redis sorted set
export async function GET() {
  const queries = await redis.zrevrange("search:popular:queries", 0, 19);
  return NextResponse.json({ queries });
}
```

### 4.3 `POST /api/search/click`

```typescript
// src/app/api/search/click/route.ts
// Track which result was clicked (for popularity ranking)
export async function POST(req: NextRequest) {
  const { query, resultId, entityType } = await req.json();

  // Increment popularity on SearchEntry
  await prisma.searchEntry.update({
    where: { id: resultId },
    data: { popularity: { increment: 1 } },
  });

  // Track query in Redis popular set
  await redis.zincrby("search:popular:queries", 1, query);

  return NextResponse.json({ ok: true });
}
```

### 4.4 Response Shape

```typescript
// src/lib/types.ts (add)
interface SearchResult {
  id: string;
  entityType: "city" | "country" | "timezone" | "calculator" | "holiday";
  name: string;
  nameLocal?: string;
  context?: string;        // e.g. "France" for a city
  href: string;            // full path, locale-aware
  slug?: string;
  rank: number;
  popularity: number;
  icon?: string;           // lucide icon name for UI
  highlight?: {            // pre-computed match positions
    nameRanges: [number, number][];      // [start, end] pairs
    contextRanges?: [number, number][];
  };
}

interface SearchResponse {
  results: SearchResult[];
  query: string;
  cached: "hot" | "redis" | "db";
  total: number;
}
```

---

## 5. Ranking Algorithm

### 5.1 Base Rank Weights

| Entity Type | Base Rank | Rationale |
|-------------|-----------|-----------|
| city | 1000 | Most searched, highest volume |
| country | 800 | Second most common |
| timezone | 500 | Niche but important |
| calculator | 300 | Tool searches |
| holiday | 200 | Seasonal queries |

### 5.2 Dynamic Boost Factors

```sql
ORDER BY
  -- Exact prefix match gets huge boost
  CASE WHEN name ILIKE $query || '%' THEN 10000 ELSE 0 END
  + rank                              -- entity type weight
  + LEAST(popularity, 5000)           -- click-through popularity (capped)
  + CASE
      WHEN entityType = 'city' AND population > 1000000 THEN 2000
      WHEN entityType = 'city' AND population > 500000 THEN 1000
      WHEN entityType = 'city' AND population > 100000 THEN 500
      ELSE 0
    END                               -- city population boost
  DESC,
  similarity(name, $query) DESC       -- trigram similarity tiebreaker
```

### 5.3 Final Result Order

1. Exact prefix match on city name (e.g. "Lon" → "London")
2. High-population cities matching prefix
3. Country prefix match
4. Fuzzy trigram match on cities (e.g. "Lundon" → "London")
5. Fuzzy match on countries
6. Timezone match
7. Calculator/holiday match
8. Context match (e.g. city "Lyon" when searching country "France")

---

## 6. Highlight System

### 6.1 Server-Side Highlight Pre-computation

```typescript
function computeHighlights(text: string, query: string): [number, number][] {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  const ranges: [number, number][] = [];
  let idx = 0;

  // Find all non-overlapping match ranges
  while ((idx = t.indexOf(q, idx)) !== -1) {
    ranges.push([idx, idx + q.length]);
    idx += q.length;
  }

  return ranges;
}
```

### 6.2 Client Rendering

```typescript
// No-op in design phase — UI to use <strong> tags at match ranges
// e.g. "Lon<strong>don</strong>" for query "lon"
```

---

## 7. Database Seed Script

```typescript
// prisma/seed-search.ts — populate SearchEntry from all data sources

async function seedSearchEntries() {
  // Clear existing
  await prisma.searchEntry.deleteMany();

  const entries: Prisma.SearchEntryCreateManyInput[] = [];

  // 1. Cities (65k+)
  const cities = JSON.parse(fs.readFileSync("public/data/cities50k.json", "utf8"));
  for (const c of cities) {
    entries.push({
      entityType: "city",
      entityId: c.slug,
      name: c.name,
      context: countryMap.get(c.countryCode) || c.countryCode,
      tags: [c.countryCode, c.timezone, c.region].filter(Boolean),
      rank: 1000,
      metadata: { slug: c.slug, countryCode: c.countryCode, timezone: c.timezone },
    });
  }

  // 2. Countries (195)
  for (const c of countries) {
    entries.push({
      entityType: "country",
      entityId: getCountrySlug(c),
      name: c.name,
      nameLocal: c.nativeName,
      tags: [c.code, c.region, c.subregion],
      rank: 800,
      metadata: { code: c.code, slug: getCountrySlug(c) },
    });
  }

  // 3. Timezones (120+)
  for (const tz of timezones) {
    entries.push({
      entityType: "timezone",
      entityId: tz.name,
      name: tz.name,
      context: tz.abbreviation,
      tags: [tz.abbreviation, `UTC${tz.offset}`],
      rank: 500,
      metadata: { slug: getTimezoneSlug(tz) },
    });
  }

  // 4. Calculators (from existing tool data)
  for (const tool of allCalculators) {
    entries.push({
      entityType: "calculator",
      entityId: tool.id,
      name: tool.title,
      tags: [tool.category],
      rank: 300,
      metadata: { href: tool.path, icon: tool.icon },
    });
  }

  // 5. Holidays
  for (const h of holidays) {
    entries.push({
      entityType: "holiday",
      entityId: `${h.name}-${h.date}`,
      name: h.name,
      nameLocal: h.localName,
      context: h.countries.join(", "),
      tags: h.countries,
      rank: 200,
      metadata: { date: h.date, countries: h.countries },
    });
  }

  // Batch insert
  await prisma.searchEntry.createMany({ data: entries });
  console.log(`Seeded ${entries.length} search entries`);
}
```

---

## 8. Performance Plan (65k+ Cities)

### 8.1 Database Optimization

| Technique | Impact |
|-----------|--------|
| GIN trigram index on `name` | Reduces fuzzy scan from 65k rows to ~100 rows per query |
| Partial `popularity` index | Popular fallback queries are instant |
| `work_mem` tuning (8MB → 64MB) | Trigram similarity in-memory sort fits |
| Connection pooling (PgBouncer) | 50 concurrent → 5000+ concurrent |

### 8.2 Query Performance Estimates

| Scenario | Without Index | With GIN Trigram | With Redis Cache |
|----------|--------------|-----------------|------------------|
| Cold query "lon" | ~180ms (seq scan) | ~8ms | — |
| Warm query "lon" | ~80ms (OS cache) | ~3ms | — |
| Cached query "lon" | — | — | <1ms |
| Popular queries | — | — | <1ms (hot LRU) |

### 8.3 Throughput Planning

```
50,000 concurrent users × 3 searches/min = 2,500 req/s peak

Redis (60s TTL): ~90% cache hit rate on popular queries
  → 250 req/s hit PostgreSQL (GIN indexed)
  → PostgreSQL handles 250 req/s easily with 2 vCPU

Worst case: 10k unique queries/min → 166 req/s to PostgreSQL
→ GIN index sorts ~100 rows per query → 16,600 rows scanned/sec → trivial
```

### 8.4 Rate Limiting

```typescript
// Upstash Redis rate limiter (edge-compatible)
import { Ratelimit } from "@upstash/ratelimit";

const searchRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "10s"), // 20 requests per 10s per IP
  analytics: true,
});

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  const { success, remaining } = await searchRatelimit.limit(ip);
  if (!success) {
    return NextResponse.json(
      { error: "rate_limited", message: "Too many requests" },
      { status: 429, headers: { "X-RateLimit-Remaining": String(remaining) } }
    );
  }
  // ... proceed with search
}
```

---

## 9. Naive Fallback (No DB, No Cache)

If PostgreSQL/Redis are unreachable, the API degrades to client-side filtering of the 50k JSON dataset:

```typescript
// src/lib/search-fallback.ts
import cities from "@/public/data/cities50k.json";

export function fallbackSearch(query: string, limit = 10): SearchResult[] {
  const q = query.toLowerCase();
  const results: SearchResult[] = [];

  for (const c of cities) {
    if (results.length >= limit) break;
    if (c.name.toLowerCase().includes(q)) {
      results.push({
        id: c.slug,
        entityType: "city",
        name: c.name,
        context: c.countryCode,
        highlight: computeHighlights(c.name, q),
        // ...
      });
    }
  }

  return results;
}
```

---

## 10. Integration Points (No UI Changes)

### 10.1 Navbar Integration Hook

```typescript
// src/components/shared/navbar.tsx (add search state only — no UI)
// A SearchCommand component is mounted as the last nav item.
// It uses the existing Command palette pattern.
// Keyboard shortcut: Cmd+K / Ctrl+K to open.
```

### 10.2 Search Route (`/api/search`)

Runs at edge (Vercel Edge or custom edge server) for minimum latency:
- Redis hot cache check (0.5ms)
- Rate limit check (0.5ms)
- PostgreSQL query if cache miss (3-8ms)
- Total p50: <10ms, p95: <50ms

### 10.3 Analytics Pipeline

```
Search click → POST /api/search/click → increment popularity
  → Redis ZINCRBY (1ms)
  → Batch write to PostgreSQL every 60s via cron
  → Seed script re-popularity update daily
```

---

## 11. Implementation Order

| Phase | Task | Depends On |
|-------|------|------------|
| 1 | Enable `pg_trgm` extension, create `SearchEntry` model, run migration | — |
| 2 | Write `prisma/seed-search.ts` — populate from all 5 data sources | Phase 1 |
| 3 | Implement Redis cache layer (`src/lib/redis.ts` + `src/lib/search-cache.ts`) | — |
| 4 | Implement `GET /api/search` with 3-layer cache | Phases 2, 3 |
| 5 | Implement `GET /api/search/popular` + `POST /api/search/click` | Phase 3 |
| 6 | Add rate limiting | Phase 4 |
| 7 | Add `SearchCommand` component to navbar (Cmd+K) | Phase 4 |
| 8 | Client-side highlight rendering + keyboard nav | Phase 7 |
| 9 | localStorage recent searches | Phase 7 |
| 10 | Load testing (50k concurrent) | All phases |

---

## 12. Open Questions

1. **Locale-aware search**: Should results be localized (French user sees "Londres" instead of "London")? Current design uses English names for all — but `nameLocal` field can hold the native name for locale-aware ranking.

2. **Debounce timing**: 150ms is aggressive — may need 200-250ms on slower connections. Consider adaptive debounce based on `navigator.connection.effectiveType`.

3. **Meilisearch migration path**: If PostgreSQL search becomes a bottleneck, the `SearchEntry` model maps 1:1 to a Meilisearch index. The API layer would swap the PostgreSQL query for a Meilisearch JS SDK call with the same response shape.
