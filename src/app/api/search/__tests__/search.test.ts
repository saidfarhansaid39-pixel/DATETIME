import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    searchEntry: {
      findMany: vi.fn().mockResolvedValue([]),
    },
  },
}));

vi.mock("@/lib/redis", () => ({
  searchCache: {
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn(),
    trackQuery: vi.fn(),
  },
}));

import { prisma } from "@/lib/prisma";

function createRequest(url: string, ip?: string): NextRequest {
  const req = new NextRequest(new Request(url));
  if (ip) req.headers.set("x-forwarded-for", ip);
  return req;
}

describe("Search API", () => {
  let GET: typeof import("../route").GET;
  let popularQueries: Map<string, number>;

  beforeEach(async () => {
    vi.clearAllMocks();
    const mod = await import("../route");
    const state = await import("../search-state");
    GET = mod.GET;
    popularQueries = state.popularQueries;
    popularQueries.clear();
  });

  it("returns 429 when rate limited", async () => {
    for (let i = 0; i < 20; i++) {
      const req = createRequest("http://localhost/api/search?q=test", "10.0.0.1");
      await GET(req);
    }
    const req = createRequest("http://localhost/api/search?q=test", "10.0.0.1");
    const res = await GET(req);
    expect(res.status).toBe(429);
    const body = await res.json();
    expect(body.error).toBe("rate_limited");
  });

  it("returns empty results for short query (< 2 chars)", async () => {
    const req = createRequest("http://localhost/api/search?q=a", "10.0.0.2");
    const res = await GET(req);
    const body = await res.json();
    expect(body.results).toEqual([]);
  });

  it("returns results from hot cache", async () => {
    const mockResults = [{ id: 1, name: "London", rank: 1, popularity: 100 }];
    (prisma.searchEntry.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(mockResults);

    const req1 = createRequest("http://localhost/api/search?q=London", "10.0.0.3");
    const res1 = await GET(req1);
    const body1 = await res1.json();
    expect(body1.cached).toBe("db");

    const req2 = createRequest("http://localhost/api/search?q=London", "10.0.0.3");
    const res2 = await GET(req2);
    const body2 = await res2.json();
    expect(body2.cached).toBe("hot");
    expect(body2.results).toEqual(mockResults);
  });

  it("returns results from DB", async () => {
    const mockResults = [{ id: 1, name: "Paris", rank: 1, popularity: 100 }];
    (prisma.searchEntry.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(mockResults);

    const req = createRequest("http://localhost/api/search?q=Paris", "10.0.0.4");
    const res = await GET(req);
    const body = await res.json();
    expect(body.cached).toBe("db");
    expect(body.results).toEqual(mockResults);
  });

  it("sorts prefix matches first", async () => {
    const mockResults = [
      { id: 1, name: "Hamburg", rank: 1, popularity: 200 },
      { id: 2, name: "Berlin City", rank: 1, popularity: 100 },
      { id: 3, name: "Berlin", rank: 1, popularity: 80 },
      { id: 4, name: "Berlin Wall", rank: 1, popularity: 50 },
    ];
    const prismaOrder = [...mockResults].sort((a, b) => b.popularity - a.popularity);
    (prisma.searchEntry.findMany as ReturnType<typeof vi.fn>).mockResolvedValue(prismaOrder);

    const req = createRequest("http://localhost/api/search?q=Berlin", "10.0.0.5");
    const res = await GET(req);
    const body = await res.json();
    expect(body.results[0].name).toBe("Berlin City");
    expect(body.results[1].name).toBe("Berlin");
    expect(body.results[2].name).toBe("Berlin Wall");
    expect(body.results[3].name).toBe("Hamburg");
  });

  it("respects limit parameter", async () => {
    const mockResults = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      name: `City ${i}`,
      rank: 1,
      popularity: 100 - i,
    }));
    (prisma.searchEntry.findMany as ReturnType<typeof vi.fn>).mockResolvedValue([...mockResults]);

    const req = createRequest("http://localhost/api/search?q=City&limit=3", "10.0.0.6");
    const res = await GET(req);
    const body = await res.json();
    expect(body.results.length).toBeLessThanOrEqual(3);
  });
});
