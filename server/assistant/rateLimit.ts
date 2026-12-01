/**
 * Sliding-window limiter kept in memory.
 *
 * Best effort: serverless platforms run several instances, each with its own
 * memory, so the real limit can be a multiple of the configured one. It still
 * stops a single visitor from hammering the endpoint. For a hard guarantee,
 * add the hosting platform's rate limiting (e.g. a Cloudflare rate-limit rule)
 * and set a monthly spend limit at the AI provider.
 */
export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the next request would be allowed (0 when allowed). */
  retryAfterSeconds: number;
}

const MAX_TRACKED_CLIENTS = 10_000;

export function createRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  now?: () => number;
}) {
  const now = options.now ?? Date.now;
  const hitsByClient = new Map<string, number[]>();

  return {
    check(clientKey: string): RateLimitResult {
      const time = now();
      const windowStart = time - options.windowMs;
      const recent = (hitsByClient.get(clientKey) ?? []).filter((hit) => hit > windowStart);

      if (recent.length >= options.maxRequests) {
        const oldest = recent[0] ?? time;
        hitsByClient.set(clientKey, recent);
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((oldest + options.windowMs - time) / 1000)),
        };
      }

      recent.push(time);
      // Re-insert so Map order tracks recency; evict the stalest client when full.
      hitsByClient.delete(clientKey);
      hitsByClient.set(clientKey, recent);
      if (hitsByClient.size > MAX_TRACKED_CLIENTS) {
        const stalest = hitsByClient.keys().next().value;
        if (stalest !== undefined) hitsByClient.delete(stalest);
      }
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
