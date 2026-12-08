/**
 * In-memory sliding window. MVP only: on serverless each instance keeps its own
 * counters, so the real limit is max × instances. Move to a shared store
 * (e.g. Upstash Redis) if spam becomes a problem.
 */
export function createRateLimiter(opts: { max: number; windowMs: number }) {
  const hits = new Map<string, number[]>();
  return function allow(key: string, now: number): boolean {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < opts.windowMs);
    if (recent.length >= opts.max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 10_000) hits.clear();
    return true;
  };
}
