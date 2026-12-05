import { NextRequest, NextResponse } from "next/server";
import { resetPasswordSchema } from "@/lib/validations";
import { resetPasswordWithToken } from "@/lib/password-reset";
import { clearSessionCookie } from "@/lib/auth";
import {
  authRateLimit,
  clientIp,
  tooManyAttemptsMessage,
} from "@/lib/auth-rate-limit";
import { crossSiteRequest } from "@/lib/api-guards";

/**
 * POST /api/auth/reset-password  { token, password, confirmPassword }
 *
 * Sets the new password, consumes the token and signs the account out on every
 * device (including this browser, which then logs in with the new password).
 */
export async function POST(req: NextRequest) {
  try {
    const blocked = crossSiteRequest(req);
    if (blocked) return blocked;

    const limit = await authRateLimit("reset-ip", clientIp(req.headers), 10, 60 * 60);
    if (!limit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(limit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Please check the form and try again",
          issues: parsed.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const result = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
    if (!result.ok) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    await clearSessionCookie();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Reset password error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { success: false, error: "Server error. Please try again." },
      { status: 500 }
    );
  }
}
