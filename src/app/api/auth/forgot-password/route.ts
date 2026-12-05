import { NextRequest, NextResponse, after } from "next/server";
import { forgotPasswordSchema } from "@/lib/validations";
import { requestPasswordReset } from "@/lib/password-reset";
import {
  authRateLimit,
  clientIp,
  tooManyAttemptsMessage,
} from "@/lib/auth-rate-limit";
import { crossSiteRequest } from "@/lib/api-guards";
import { emailConfigured } from "@/lib/email";

/**
 * POST /api/auth/forgot-password  { email }
 *
 * Always answers with the same neutral message, whether or not the email is
 * registered. The account lookup and email delivery run after the response
 * has been sent (`after`), so response time does not reveal it either.
 */
const NEUTRAL_MESSAGE =
  "If an account is registered with this email, we have sent a password reset link. It expires in 30 minutes.";

/** Shown while no email provider is configured - never claim an email was sent. */
const RESET_UNAVAILABLE_MESSAGE =
  "Password reset by email is not available yet. Please contact the Vizag Properties team by phone or WhatsApp and we will help you regain access.";

export async function POST(req: NextRequest) {
  try {
    const blocked = crossSiteRequest(req);
    if (blocked) return blocked;

    // Without an email provider no link can be delivered: refuse clearly
    // (same answer for every address, so nothing about accounts is revealed)
    // and create no token.
    if (!emailConfigured()) {
      return NextResponse.json(
        { success: false, unavailable: true, error: RESET_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }

    const ipLimit = await authRateLimit("forgot-ip", clientIp(req.headers), 10, 60 * 60);
    if (!ipLimit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(ipLimit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address" },
        { status: 400 }
      );
    }
    const email = parsed.data.email.toLowerCase().trim();

    // Resend limit per email address: at most 3 links per hour. Applied to
    // every address (registered or not) so the response stays identical.
    const emailLimit = await authRateLimit("forgot-email", email, 3, 60 * 60);
    if (!emailLimit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(emailLimit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    after(async () => {
      try {
        await requestPasswordReset(email);
      } catch (err) {
        console.error(
          "Password reset request failed:",
          err instanceof Error ? err.message : "unknown error"
        );
      }
    });

    return NextResponse.json({ success: true, message: NEUTRAL_MESSAGE });
  } catch (err) {
    console.error("Forgot password error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { success: false, error: "Server error. Please try again." },
      { status: 500 }
    );
  }
}
