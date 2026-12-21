// batas percobaan per IP, disimpan di memori (reset kalau container restart)

type Bucket = { count: number; resetAt: number };

export type RateLimitResult = { ok: true } | { ok: false; retryAfterMs: number };

export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const buckets = new Map<string, Bucket>();

  return function hit(key: string, now = Date.now()): RateLimitResult {
    // bersihin yang udah kadaluarsa biar memori ga numpuk
    if (buckets.size > 10_000) {
      for (const [k, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(k);
      }
    }

    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { ok: true };
    }
    if (bucket.count >= limit) {
      return { ok: false, retryAfterMs: bucket.resetAt - now };
    }
    bucket.count++;
    return { ok: true };
  };
}

export function minutesLeft(ms: number): number {
  return Math.max(1, Math.ceil(ms / 60_000));
}

export const loginLimit = createRateLimiter({ limit: 3, windowMs: 30 * 60_000 });
export const checkoutLimit = createRateLimiter({ limit: 3, windowMs: 60 * 60_000 });
