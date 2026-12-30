export const MAX_REQUESTS = 20;
export const WINDOW_MS = 10 * 60 * 1000;

const counts = new Map<string, number>();
let windowStart = 0;

/**
 * Counts a request and says whether this visitor has made too many.
 *
 * shortcut: counts live in one server instance's memory, so a busy site allows
 * more than the limit. Move them to a shared store if the quota is abused.
 */
export function isRateLimited(visitor: string, now = Date.now()): boolean {
  if (now - windowStart >= WINDOW_MS) {
    windowStart = now;
    counts.clear();
  }
  const count = (counts.get(visitor) ?? 0) + 1;
  counts.set(visitor, count);
  return count > MAX_REQUESTS;
}
