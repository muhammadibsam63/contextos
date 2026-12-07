import { AppError } from "@/lib/api/errors";

/**
 * Process-local limiter. Adequate for a single instance and for tests.
 * For multi-instance deployments swap `hits` for Redis (see DEPLOYMENT.md);
 * the interface intentionally matches that swap.
 */
type Bucket = { count: number; resetAt: number };
const hits = new Map<string, Bucket>();

export interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
}

export function rateLimit({ key, limit, windowMs }: RateLimitOptions): { remaining: number; resetAt: number } {
  if (process.env.RATE_LIMIT_DISABLED === "true" || process.env.NODE_ENV === "test") {
    return { remaining: limit, resetAt: Date.now() + windowMs };
  }
  const now = Date.now();
  const bucket = hits.get(key);
  if (!bucket || bucket.resetAt <= now) {
    const fresh = { count: 1, resetAt: now + windowMs };
    hits.set(key, fresh);
    if (hits.size > 10_000) {
      // opportunistic cleanup so the map cannot grow without bound
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    }
    return { remaining: limit - 1, resetAt: fresh.resetAt };
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    throw new AppError("RATE_LIMITED", "Too many requests. Please slow down and retry shortly.", 429, {
      retryAfterMs: bucket.resetAt - now,
    });
  }
  return { remaining: limit - bucket.count, resetAt: bucket.resetAt };
}

export function clientKey(req: Request, scope: string, subject?: string): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return `${scope}:${subject ?? ip}`;
}

export function resetRateLimits() {
  hits.clear();
}
