export function createRateLimit(maxReqs: number, windowMs: number) {
  const store = new Map<string, { count: number; resetAt: number }>();
  return {
    check(ip: string): boolean {
      const now = Date.now();
      const entry = store.get(ip);
      if (!entry || entry.resetAt < now) {
        store.set(ip, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (entry.count >= maxReqs) return false;
      entry.count++;
      return true;
    },
  };
}

export const searchRateLimit = createRateLimit(20, 10_000);
export const apiRateLimit = createRateLimit(60, 60_000);
