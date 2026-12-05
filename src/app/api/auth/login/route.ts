import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  authenticateAdmin,
  authenticateSeller,
  setSessionCookie,
} from "@/lib/auth";
import {
  authRateLimit,
  clientIp,
  tooManyAttemptsMessage,
} from "@/lib/auth-rate-limit";
import { crossSiteRequest } from "@/lib/api-guards";
import { parseLoginIdentifier } from "@/lib/phone";

/**
 * POST /api/auth/login
 *
 *   Seller: { role: "builder", identifier: "<mobile or email>", password }
 *           (`email` is still accepted in place of `identifier` for older clients)
 *   Admin:  { role: "admin", email, password }   - unchanged, email only
 */
const schema = z.object({
  /** "builder" logs in any seller account type (builder, owner or agent). */
  role: z.enum(["admin", "builder"]),
  identifier: z.string().max(200).optional(),
  email: z.string().max(200).optional(),
  password: z.string().min(1).max(200),
});

const LOGIN_WINDOW_SECONDS = 15 * 60;

export async function POST(req: NextRequest) {
  try {
    const blocked = crossSiteRequest(req);
    if (blocked) return blocked;

    const ip = clientIp(req.headers);
    const ipLimit = await authRateLimit("login-ip", ip, 20, LOGIN_WINDOW_SECONDS);
    if (!ipLimit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(ipLimit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid input" },
        { status: 400 }
      );
    }
    const { role, password } = parsed.data;
    const rawIdentifier = (parsed.data.identifier ?? parsed.data.email ?? "").trim();

    const id = parseLoginIdentifier(rawIdentifier);
    if (id.kind === "invalid" || (role === "admin" && id.kind !== "email")) {
      return NextResponse.json(
        {
          success: false,
          error:
            role === "admin"
              ? "Please enter a valid email"
              : "Enter a valid 10-digit mobile number or email address",
        },
        { status: 400 }
      );
    }

    // Per-account limit (keyed on the normalised identifier) on top of the
    // per-IP limit, so one account cannot be brute-forced from many IPs.
    const idLimit = await authRateLimit(
      `login-${role}`,
      id.value,
      10,
      LOGIN_WINDOW_SECONDS
    );
    if (!idLimit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(idLimit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    const user =
      role === "admin"
        ? await authenticateAdmin(id.value, password)
        : await authenticateSeller(id.value, password);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error:
            role === "admin"
              ? "Invalid email or password"
              : "Incorrect mobile number / email or password",
        },
        { status: 401 }
      );
    }

    await setSessionCookie(user);
    return NextResponse.json({ success: true, user });
  } catch (err) {
    // Never log the request body (it contains the password).
    console.error("Login request failed:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { success: false, error: "Server error" },
      { status: 500 }
    );
  }
}
