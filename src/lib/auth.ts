import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { builders, admins } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { createSlug } from "./slug";
import { normalizePublisherType } from "./publishers";
import { normalizeIndianMobile, parseLoginIdentifier } from "./phone";
import { getAuthSecret } from "./auth-secret";
import { DUMMY_HASH, isSellerSessionCurrent } from "./auth-crypto";

export { isSellerSessionCurrent };
import type { PublisherType } from "@/db/schema";

const SESSION_COOKIE = "vp_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * NOTE on `role`:
 * - "admin"   → back-office admin
 * - "builder" → any seller account (builder, property owner or real-estate agent).
 *
 * The name is kept for backwards compatibility with sessions that were issued
 * before owner/agent accounts existed. The finer-grained account type travels
 * in `publisherType` and always falls back to "builder" for old tokens.
 *
 * `email` is null for seller accounts registered with a mobile number only.
 * `sv` is the account's session version when the token was issued (0 for
 * tokens issued before session versions existed).
 */
export type SessionUser = {
  id: number;
  email: string | null;
  name: string;
  role: "admin" | "builder";
  slug?: string;
  publisherType?: PublisherType;
  phone?: string | null;
  sv?: number;
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getAuthSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    const role = payload.role === "admin" ? "admin" : "builder";
    return {
      id: payload.id as number,
      email: typeof payload.email === "string" ? payload.email : null,
      name: payload.name as string,
      role,
      slug: payload.slug as string | undefined,
      publisherType: normalizePublisherType(payload.publisherType),
      phone: typeof payload.phone === "string" ? payload.phone : null,
      sv: typeof payload.sv === "number" ? payload.sv : 0,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Returns the authenticated seller (builder / owner / agent) or null.
 * The account type is always derived from the server-side session payload and
 * re-checked against the database — never from client input.
 */
export async function getSellerSession(): Promise<SessionUser | null> {
  const session = await getSession();
  if (!session || session.role !== "builder") return null;
  return session;
}

/** Freshly loads the account row (isActive, isVerified, publisherType, ...). */
export async function getCurrentAccount() {
  const session = await getSellerSession();
  if (!session) return null;
  const [account] = await db
    .select()
    .from(builders)
    .where(eq(builders.id, session.id))
    .limit(1);
  if (!account || !isSellerSessionCurrent(session, account)) return null;
  return account;
}

export async function setSessionCookie(user: SessionUser) {
  const token = await createSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

type BuilderRow = typeof builders.$inferSelect;

function sellerSessionFromAccount(account: BuilderRow): SessionUser {
  return {
    id: account.id,
    email: account.email,
    name: account.name,
    role: "builder",
    slug: account.slug,
    publisherType: normalizePublisherType(account.publisherType),
    phone: account.mobileE164,
    sv: account.sessionVersion,
  };
}

/** @deprecated kept for existing callers - use authenticateSeller. */
export async function authenticateBuilder(
  email: string,
  password: string
): Promise<SessionUser | null> {
  return authenticateSeller(email, password);
}

/** Finds a seller account by email or (normalised) mobile number. */
async function findSellerByIdentifier(identifier: string): Promise<BuilderRow | null> {
  const parsed = parseLoginIdentifier(identifier);
  if (parsed.kind === "invalid") return null;
  const [account] = await db
    .select()
    .from(builders)
    .where(
      parsed.kind === "email"
        ? eq(builders.email, parsed.value)
        : eq(builders.mobileE164, parsed.value)
    )
    .limit(1);
  return account ?? null;
}

/**
 * Logs in any seller account type (builder, owner or agent) with a mobile
 * number or an email address. Email lookups behave exactly as before
 * (lower-cased, trimmed).
 */
export async function authenticateSeller(
  identifier: string,
  password: string
): Promise<SessionUser | null> {
  const account = await findSellerByIdentifier(identifier);
  // Always run one bcrypt comparison so timing does not reveal whether the
  // account exists or is active.
  const ok = await verifyPassword(password, account?.passwordHash ?? DUMMY_HASH);
  if (!account || !account.isActive || !ok) return null;
  return sellerSessionFromAccount(account);
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<SessionUser | null> {
  const [admin] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email.toLowerCase().trim()))
    .limit(1);

  const ok = await verifyPassword(password, admin?.passwordHash ?? DUMMY_HASH);
  if (!admin || !ok) return null;

  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: "admin",
  };
}

// ────────────────────────────────────────────────────────────
// Password change (signed-in seller)
// ────────────────────────────────────────────────────────────

export type ChangePasswordResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string; status: number };

/**
 * Verifies the current password, stores the new hash and increments the
 * session version (signs out every other device). Returns a fresh session for
 * the current device.
 */
export async function changeSellerPassword(
  accountId: number,
  currentPassword: string,
  newPassword: string
): Promise<ChangePasswordResult> {
  const [account] = await db
    .select()
    .from(builders)
    .where(eq(builders.id, accountId))
    .limit(1);
  if (!account || !account.isActive) {
    return { ok: false, error: "Your account is inactive. Please contact support.", status: 403 };
  }
  const ok = await verifyPassword(currentPassword, account.passwordHash);
  if (!ok) {
    return { ok: false, error: "Your current password is incorrect", status: 400 };
  }

  const passwordHash = await hashPassword(newPassword);
  const [updated] = await db
    .update(builders)
    .set({
      passwordHash,
      sessionVersion: sql`${builders.sessionVersion} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(builders.id, accountId))
    .returning();

  return { ok: true, user: sellerSessionFromAccount(updated) };
}

// ────────────────────────────────────────────────────────────
// Registration
// ────────────────────────────────────────────────────────────

export type RegisterSellerInput = {
  name: string;
  companyName?: string | null;
  /** Optional - accounts can be created with a mobile number only. */
  email?: string | null;
  /** Required - any accepted Indian mobile format; stored normalised. */
  phone: string;
  whatsappNumber?: string | null;
  password: string;
  publisherType: PublisherType;
  city?: string | null;
  locality?: string | null;
  address?: string | null;
};

export type RegisterResult =
  | { ok: true; user: SessionUser }
  | { ok: false; error: string };

const DUPLICATE_MOBILE =
  "An account with this mobile number already exists. Please log in instead.";
const DUPLICATE_EMAIL =
  "An account with this email already exists. Please log in instead.";

/** Creates a unique slug for an account (company/person name). */
async function uniqueAccountSlug(base: string): Promise<string> {
  const baseSlug = createSlug(base) || "account";
  let slug = baseSlug;
  let i = 1;
  while (true) {
    const existing = await db
      .select({ id: builders.id })
      .from(builders)
      .where(eq(builders.slug, slug))
      .limit(1);
    if (existing.length === 0) break;
    slug = `${baseSlug}-${i++}`;
  }
  return slug;
}

/** Postgres unique-violation (23505), possibly wrapped by Drizzle. */
function uniqueViolation(err: unknown): string | null {
  const e = err as { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } };
  const code = e?.code ?? e?.cause?.code;
  if (code !== "23505") return null;
  return e?.constraint ?? e?.cause?.constraint ?? "unknown";
}

/**
 * Registers a new self-service seller account.
 * Duplicate mobile numbers / emails are reported as a friendly error; other
 * database errors are thrown.
 */
export async function registerSeller(
  input: RegisterSellerInput
): Promise<RegisterResult> {
  const mobile = normalizeIndianMobile(input.phone);
  if (!mobile) {
    return { ok: false, error: "Enter a valid 10-digit Indian mobile number" };
  }
  const email = input.email?.trim() ? input.email.toLowerCase().trim() : null;
  const publisherType = normalizePublisherType(input.publisherType);

  const [mobileTaken] = await db
    .select({ id: builders.id })
    .from(builders)
    .where(eq(builders.mobileE164, mobile))
    .limit(1);
  if (mobileTaken) return { ok: false, error: DUPLICATE_MOBILE };

  if (email) {
    const [emailTaken] = await db
      .select({ id: builders.id })
      .from(builders)
      .where(eq(builders.email, email))
      .limit(1);
    if (emailTaken) return { ok: false, error: DUPLICATE_EMAIL };
  }

  const passwordHash = await hashPassword(input.password);
  const slug = await uniqueAccountSlug(input.companyName || input.name);

  try {
    const [account] = await db
      .insert(builders)
      .values({
        name: input.name.trim(),
        slug,
        email,
        phone: mobile,
        mobileE164: mobile,
        passwordHash,
        publisherType,
        companyName: input.companyName?.trim() || null,
        whatsappNumber: input.whatsappNumber?.trim() || null,
        locality: input.locality?.trim() || null,
        city: input.city?.trim() || null,
        address: input.address?.trim() || null,
        isActive: true,
        isVerified: false,
      })
      .returning();

    return { ok: true, user: sellerSessionFromAccount(account) };
  } catch (err) {
    // Two simultaneous sign-ups with the same number / email.
    const constraint = uniqueViolation(err);
    if (constraint?.includes("mobile")) return { ok: false, error: DUPLICATE_MOBILE };
    if (constraint?.includes("email")) return { ok: false, error: DUPLICATE_EMAIL };
    throw err;
  }
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
