import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validations";
import { registerSeller, setSessionCookie } from "@/lib/auth";
import { notify } from "@/lib/notifications";
import {
  authRateLimit,
  clientIp,
  tooManyAttemptsMessage,
} from "@/lib/auth-rate-limit";
import { crossSiteRequest } from "@/lib/api-guards";

/**
 * Self-service registration for Builders, Property Owners and Agents.
 * The account type is validated against the enum; everything else is
 * normalised server-side.
 */
export async function POST(req: NextRequest) {
  try {
    const blocked = crossSiteRequest(req);
    if (blocked) return blocked;

    // Basic abuse protection for the public endpoint (shared across instances).
    const limit = await authRateLimit("register-ip", clientIp(req.headers), 10, 60 * 60);
    if (!limit.ok) {
      return NextResponse.json(
        { success: false, error: tooManyAttemptsMessage(limit.retryAfterSeconds) },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const parsed = registrationSchema.safeParse(body);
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

    const data = parsed.data;
    const result = await registerSeller({
      name: data.fullName,
      companyName: data.companyName || null,
      email: data.email || null,
      phone: data.mobile,
      whatsappNumber: data.whatsapp || null,
      password: data.password,
      publisherType: data.accountType,
      city: data.city || "Visakhapatnam",
      locality: data.locality || null,
      address: data.address || null,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 409 }
      );
    }

    await setSessionCookie(result.user);

    void notify("registration", {
      to: { email: result.user.email, phone: result.user.phone, name: result.user.name },
      data: { publisherType: result.user.publisherType },
    });

    return NextResponse.json({ success: true, user: result.user });
  } catch (err) {
    // Log the error message only (never the request body with the password)
    // and do not send internal database errors to the browser.
    console.error("Registration error:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      {
        success: false,
        error: "Could not create your account. Please try again.",
      },
      { status: 500 }
    );
  }
}
