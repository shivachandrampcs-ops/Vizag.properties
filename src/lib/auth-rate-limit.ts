import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimitKey } from "./auth-crypto";

/**
 * Postgres-backed fixed-window rate limiter for authentication endpoints.
 *
 * The in-memory limiter in `rate-limit.ts` is per serverless instance, so on
 * Vercel it barely limits anything. These counters live in `auth_rate_limits`
 * and therefore hold across instances.
 *
 * Keys never contain raw personal data: the identifying part (IP address,
 * email, mobile number) is HMAC-SHA256-hashed with the server secret.
 */

export type AuthRateLimitResult = {
  ok: boolean;
  retryAfterSeconds: number;
};

export async function authRateLimit(
  scope: string,
  identity: string,
  limit: number,
  windowSeconds: number
): Promise<AuthRateLimitResult> {
  const key = rateLimitKey(scope, identity);
  const window = `${Math.max(1, Math.floor(windowSeconds))} seconds`;

  const result = await db.execute<{ count: number; retry: number }>(sql`
    INSERT INTO auth_rate_limits AS r (key, count, reset_at)
    VALUES (${key}, 1, now() + ${window}::interval)
    ON CONFLICT (key) DO UPDATE SET
      count    = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.count + 1 END,
      reset_at = CASE WHEN r.reset_at <= now() THEN now() + ${window}::interval ELSE r.reset_at END
    RETURNING count, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - now()))))::int AS retry
  `);

  // Opportunistic clean-up of long-expired windows (about 1 call in 50).
  if (Math.random() < 0.02) {
    await db
      .execute(sql`DELETE FROM auth_rate_limits WHERE reset_at < now() - interval '1 day'`)
      .catch(() => {});
  }

  const row = result.rows[0];
  const count = Number(row?.count ?? 1);
  return count > limit
    ? { ok: false, retryAfterSeconds: Number(row?.retry ?? windowSeconds) }
    : { ok: true, retryAfterSeconds: 0 };
}

/** Client IP as reported by the platform proxy (Vercel sets x-forwarded-for). */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

export function tooManyAttemptsMessage(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return minutes > 1
    ? `Too many attempts. Please try again in ${minutes} minutes.`
    : "Too many attempts. Please try again in a minute.";
}
