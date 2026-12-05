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

/**
 * Client IP for rate limiting.
 *
 * Trust model (IMPORTANT):
 *   X-Forwarded-For is a comma-separated chain "<client>, <proxy1>, <proxy2>…".
 *   Each proxy APPENDS to it. The left-most entry is whatever the caller sent
 *   and is trivially spoofable; the right-most entries are added by our own
 *   infrastructure and can be trusted.
 *
 *   - Behind ONE trusted proxy (the documented nginx setup, or Vercel, which
 *     sets a single X-Forwarded-For entry), the correct value is the LAST hop.
 *   - Reading the FIRST hop (as this used to) let an attacker bypass the
 *     per-IP limit by sending "X-Forwarded-For: <random>" on every request.
 *
 *   `TRUSTED_PROXY_COUNT` is how many proxy hops sit between the real client
 *   and the app:
 *       1 (default) - nginx / Vercel / a single load balancer
 *       0           - the app is exposed directly; ignore XFF entirely
 *       2+          - an extra CDN/LB in front of nginx
 *
 *   If the header chain is shorter than expected (direct hit / misconfigured
 *   proxy), we fall back to X-Real-IP and then "unknown" so a missing hop can
 *   never be used to forge an identity.
 */
function trustedProxyCount(): number {
  const raw = Number(process.env.TRUSTED_PROXY_COUNT);
  if (!Number.isInteger(raw) || raw < 0) return 1;
  return raw;
}

export function clientIp(headers: Headers): string {
  const hops = trustedProxyCount();
  if (hops === 0) return headers.get("x-real-ip") || "unknown";

  const chain = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (chain.length >= hops) {
    // The client address is the entry immediately before our trusted hops.
    return chain[chain.length - hops];
  }

  // Chain shorter than we expect: prefer the proxy-set real IP, else unknown.
  return headers.get("x-real-ip") || "unknown";
}

export function tooManyAttemptsMessage(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return minutes > 1
    ? `Too many attempts. Please try again in ${minutes} minutes.`
    : "Too many attempts. Please try again in a minute.";
}
