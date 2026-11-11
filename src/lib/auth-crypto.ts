import { createHash, createHmac, randomBytes } from "node:crypto";
import { getAuthSecret } from "./auth-secret";

/**
 * Pure crypto helpers for authentication (no database access - unit tested).
 */

/**
 * A valid bcrypt hash (cost 10) of a discarded random value; it matches no
 * password. Compared against when no account matches, so a login attempt
 * takes the same time whether or not the email / mobile number is registered.
 */
export const DUMMY_HASH =
  "$2b$10$OfL43Ysmub8Bgpwrz0gdHOTyJ7HfXkWi/PfkAgird0L8gsRcj4.wW";

/** 32 random bytes, URL-safe (43 characters). */
export function generateResetToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only this SHA-256 hex digest of a reset token is stored. */
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Rate-limit key: "<scope>:<HMAC-SHA256(scope, identity)>". The identity (IP
 * address, email, mobile number) is never stored in clear text.
 */
export function rateLimitKey(scope: string, identity: string): string {
  const digest = createHmac("sha256", getAuthSecret())
    .update(`${scope}\u0000${identity.trim().toLowerCase()}`)
    .digest("hex");
  return `${scope}:${digest}`.slice(0, 100);
}

/**
 * A seller session is only valid while the account is active and its session
 * version still matches (changing / resetting the password signs out every
 * device that holds an older token). Tokens issued before session versions
 * existed carry no version and count as 0 - the column default - so existing
 * logins keep working after the migration.
 */
export function isSellerSessionCurrent(
  session: { sv?: number },
  account: { isActive: boolean | null; sessionVersion: number }
): boolean {
  return Boolean(account.isActive) && (session.sv ?? 0) === account.sessionVersion;
}
