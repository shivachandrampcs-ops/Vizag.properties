import { NextRequest, NextResponse } from "next/server";
import { changePasswordSchema } from "@/lib/validations";
import { changeSellerPassword, setSessionCookie } from "@/lib/auth";
import { authRateLimit, tooManyAttemptsMessage } from "@/lib/auth-rate-limit";
import { crossSiteRequest, readJson, requireSeller } from "@/lib/api-guards";

/**
 * POST /api/auth/change-password  { currentPassword, newPassword, confirmPassword }
 *
 * Signed-in sellers only. Other devices are signed out; this browser receives
 * a fresh session so the user stays logged in here.
 */
export async function POST(req: NextRequest) {
  try {
    const blocked = crossSiteRequest(req);
    if (blocked) return blocked;

    const guard = await requireSeller();
    if (!guard.ok) return guard.response;

    const limit = await authRateLimit(
      "change-password",
      String(guard.session.id),
      5,
      15 * 60
    );
    if (!limit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(limit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    const body = await readJson(req);
    const parsed = changePasswordSchema.safeParse(body);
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

    const result = await changeSellerPassword(
      guard.session.id,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status }
      );
    }

    await setSessionCookie(result.user);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Change password error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { success: false, error: "Server error. Please try again." },
      { status: 500 }
    );
  }
}
