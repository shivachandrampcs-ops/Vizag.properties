import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { builders, passwordResetTokens } from "@/db/schema";
import { hashPassword } from "./auth";
import { appBaseUrl, passwordResetEmail, sendEmail } from "./email";
import { generateResetToken, hashResetToken } from "./auth-crypto";

/**
 * Email-based password recovery for seller accounts (builder / owner / agent).
 * Admins are deliberately excluded - their password is managed with the
 * existing set-credentials script.
 *
 * - Token: 32 random bytes (base64url) - only its SHA-256 hash is stored.
 * - Valid for RESET_TOKEN_MINUTES, single use; requesting a new link cancels
 *   older unused links.
 * - A successful reset increments the account's session version, which signs
 *   the account out on every device.
 */
export const RESET_TOKEN_MINUTES = 30;

export function resetLink(token: string): string {
  return `${appBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`;
}

/**
 * Creates a token and emails the reset link if `email` belongs to an active
 * seller account. Returns nothing the caller could use to tell whether the
 * account exists.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const normalised = email.toLowerCase().trim();
  const [account] = await db
    .select({ id: builders.id, name: builders.name, email: builders.email, isActive: builders.isActive })
    .from(builders)
    .where(eq(builders.email, normalised))
    .limit(1);
  if (!account || !account.isActive || !account.email) return;

  const token = generateResetToken();
  await db.transaction(async (tx) => {
    // Serialise concurrent requests for the same account (row lock), so the
    // cancel step below always sees links created by an earlier request and
    // at most one link is ever live.
    await tx.execute(sql`SELECT id FROM builders WHERE id = ${account.id} FOR UPDATE`);
    // Cancel any earlier unused links for this account.
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: sql`now()` })
      .where(and(eq(passwordResetTokens.builderId, account.id), isNull(passwordResetTokens.usedAt)));
    await tx.insert(passwordResetTokens).values({
      builderId: account.id,
      tokenHash: hashResetToken(token),
      expiresAt: sql`now() + make_interval(mins => ${RESET_TOKEN_MINUTES})`,
    });
  });

  const message = passwordResetEmail(account.name, resetLink(token), RESET_TOKEN_MINUTES);
  await sendEmail({ to: account.email, ...message }, "password_reset");
}

/** True when the token exists, is unused and has not expired. */
export async function isResetTokenValid(token: string): Promise<boolean> {
  if (!token || token.length < 20 || token.length > 200) return false;
  const [row] = await db
    .select({ id: passwordResetTokens.id })
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, hashResetToken(token)),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, sql`now()`)
      )
    )
    .limit(1);
  return Boolean(row);
}

export type ResetResult = { ok: true } | { ok: false; error: string };

const INVALID_LINK =
  "This reset link is invalid or has expired. Please request a new one.";

/**
 * Sets a new password using a reset token. The token is claimed atomically
 * (UPDATE … WHERE used_at IS NULL), so it can never be used twice, even by
 * two simultaneous requests.
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string
): Promise<ResetResult> {
  const tokenHash = hashResetToken(token);
  const passwordHash = await hashPassword(newPassword);

  return db.transaction(async (tx) => {
    const [claimed] = await tx
      .update(passwordResetTokens)
      .set({ usedAt: sql`now()` })
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, sql`now()`)
        )
      )
      .returning({ builderId: passwordResetTokens.builderId });
    if (!claimed) return { ok: false, error: INVALID_LINK };

    const [account] = await tx
      .update(builders)
      .set({
        passwordHash,
        sessionVersion: sql`${builders.sessionVersion} + 1`,
        updatedAt: new Date(),
      })
      .where(and(eq(builders.id, claimed.builderId), eq(builders.isActive, true)))
      .returning({ id: builders.id });
    if (!account) {
      // Deactivated account: the token is consumed but nothing changes.
      return { ok: false, error: INVALID_LINK };
    }

    // Cancel any other outstanding links for this account.
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: sql`now()` })
      .where(
        and(eq(passwordResetTokens.builderId, claimed.builderId), isNull(passwordResetTokens.usedAt))
      );
    return { ok: true };
  });
}
