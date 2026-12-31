/**
 * Reads the server clock outside of the synchronous render boundary so client
 * clocks can hydrate with a real server-rendered time instead of a placeholder.
 */
export async function getServerNowMs(): Promise<number> {
  return Date.now();
}
