// In-memory popular query counter (fallback when Redis is unavailable)
export const popularQueries = new Map<string, number>();

export function trackPopularQuery(q: string) {
  const key = q.toLowerCase().trim();
  popularQueries.set(key, (popularQueries.get(key) || 0) + 1);
}
