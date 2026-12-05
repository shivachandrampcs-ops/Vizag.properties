/**
 * Secret used to sign session tokens and to hash rate-limit keys.
 *
 * In production a missing AUTH_SECRET is a hard error: previously the code
 * fell back to a value written in the source, which would let anyone forge a
 * login. Outside production a fixed development value is still used so that
 * local development works without configuration.
 *
 * Read lazily (not at import time) so `next build` does not need the secret.
 */
const DEVELOPMENT_ONLY_SECRET =
  "vizag-properties-dev-secret-change-in-production-2024";

let cached: Uint8Array | null = null;

export function getAuthSecret(): Uint8Array {
  if (cached) return cached;
  const configured = process.env.AUTH_SECRET;
  if (configured) {
    cached = new TextEncoder().encode(configured);
    return cached;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be configured in production.");
  }
  cached = new TextEncoder().encode(DEVELOPMENT_ONLY_SECRET);
  return cached;
}
