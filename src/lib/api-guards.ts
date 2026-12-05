import { NextResponse } from "next/server";
import {
  getSellerSession,
  getSession,
  isSellerSessionCurrent,
  type SessionUser,
} from "./auth";
import { db } from "@/db";
import { admins, builders } from "@/db/schema";
import { eq } from "drizzle-orm";

export type GuardResult<T> =
  | { ok: true; session: T }
  | { ok: false; response: NextResponse };

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json({ success: false, error: message }, { status: 401 });
}

export function forbidden(message = "Forbidden") {
  return NextResponse.json({ success: false, error: message }, { status: 403 });
}

export function badRequest(message: string, issues?: unknown) {
  return NextResponse.json(
    { success: false, error: message, ...(issues ? { issues } : {}) },
    { status: 400 }
  );
}

export function notFound(message = "Not found") {
  return NextResponse.json({ success: false, error: message }, { status: 404 });
}

export function serverError(err: unknown, context?: string) {
  console.error(context ?? "API error:", err);
  return NextResponse.json(
    {
      success: false,
      error: err instanceof Error ? err.message : "Server error",
    },
    { status: 500 }
  );
}

/**
 * Requires an authenticated seller (builder / owner / agent).
 * Identity always comes from the signed server session cookie — never from the
 * request body or query string.
 */
export async function requireSeller(): Promise<GuardResult<SessionUser>> {
  const session = await getSellerSession();
  if (!session) return { ok: false, response: unauthorized("Please log in to continue") };

  // Make sure the account still exists, has not been deactivated, and the
  // session was not revoked by a password change / reset.
  const [account] = await db
    .select({
      id: builders.id,
      isActive: builders.isActive,
      sessionVersion: builders.sessionVersion,
    })
    .from(builders)
    .where(eq(builders.id, session.id))
    .limit(1);

  if (!account || !account.isActive) {
    return {
      ok: false,
      response: forbidden("Your account is inactive. Please contact support."),
    };
  }
  if (!isSellerSessionCurrent(session, account)) {
    return {
      ok: false,
      response: unauthorized("Your session has expired. Please log in again."),
    };
  }

  return { ok: true, session };
}

export async function requireAdmin(): Promise<GuardResult<SessionUser>> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return { ok: false, response: unauthorized("Admin access required") };
  }
  // The signed token alone is not enough: the admin must still exist.
  const [admin] = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.id, session.id))
    .limit(1);
  if (!admin) {
    return { ok: false, response: unauthorized("Admin access required") };
  }
  return { ok: true, session };
}

/**
 * Cross-site request protection for state-changing auth endpoints (defence in
 * depth on top of SameSite=Lax cookies). Browsers send an Origin header on
 * every cross-origin POST; when present it must match this site's host.
 * Requests without an Origin header (non-browser clients) are allowed - they
 * cannot carry a victim's cookies.
 */
export function crossSiteRequest(req: Request): NextResponse | null {
  const origin = req.headers.get("origin");
  if (!origin) return null;
  const host =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host");
  try {
    if (host && new URL(origin).host === host) return null;
  } catch {
    // fall through
  }
  return forbidden("Cross-site request blocked");
}

/** Parses JSON bodies without throwing. */
export async function readJson<T = Record<string, unknown>>(
  req: Request
): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
