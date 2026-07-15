import { RateLimiterMemory } from "rate-limiter-flexible";

/**
 * NOTE: RateLimiterMemory keeps counters in the process's memory. On Vercel's
 * serverless functions each cold start gets a fresh instance, so this is a
 * best-effort throttle rather than a globally consistent one. For strict,
 * cross-instance rate limiting swap this for RateLimiterRedis (e.g. Upstash)
 * using the same interface — no call-site changes required.
 */
const points = Number(process.env.RATE_LIMIT_POINTS ?? 20);
const duration = Number(process.env.RATE_LIMIT_DURATION_SECONDS ?? 60);

const limiter = new RateLimiterMemory({ points, duration });

// Stricter limiter for sensitive auth endpoints (login/register).
const authLimiter = new RateLimiterMemory({ points: 5, duration: 60 });

export class RateLimitExceededError extends Error {
  constructor(public retrySecs: number) {
    super("Too many requests");
    this.name = "RateLimitExceededError";
  }
}

export async function consumeRateLimit(key: string): Promise<void> {
  try {
    await limiter.consume(key);
  } catch (rejection) {
    const retrySecs = Math.ceil(
      (rejection as { msBeforeNext?: number })?.msBeforeNext ?? 1000 / 1000
    );
    throw new RateLimitExceededError(retrySecs);
  }
}

export async function consumeAuthRateLimit(key: string): Promise<void> {
  try {
    await authLimiter.consume(key);
  } catch (rejection) {
    const retrySecs = Math.ceil(
      (rejection as { msBeforeNext?: number })?.msBeforeNext ?? 1000 / 1000
    );
    throw new RateLimitExceededError(retrySecs);
  }
}

/** Extracts a best-effort client identifier from a Next.js Request. */
export function getClientKey(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() ?? "unknown";
}
