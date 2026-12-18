import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.REDIS_URL || "",
  token: process.env.REDIS_TOKEN || "",
});

export const searchCache = {
  async get(q: string): Promise<Record<string, unknown>[] | null> {
    try {
      const key = `search:ac:${q.toLowerCase().trim()}`;
      const cached = await redis.get(key);
      return cached ? JSON.parse(cached as string) : null;
    } catch { return null; }
  },
  async set(q: string, results: Record<string, unknown>[]): Promise<void> {
    try {
      const key = `search:ac:${q.toLowerCase().trim()}`;
      await redis.setex(key, 60, JSON.stringify(results));
    } catch {}
  },
  async trackQuery(q: string): Promise<void> {
    try {
      const key = q.toLowerCase().trim();
      await redis.zincrby("search:popular:queries", 1, key);
    } catch {}
  },
  async getPopularQueries(limit = 20): Promise<string[]> {
    try {
      const res = await redis.zrange("search:popular:queries", 0, limit - 1, { rev: true });
      return Array.isArray(res) ? (res as string[]) : [];
    } catch { return []; }
  },
};
