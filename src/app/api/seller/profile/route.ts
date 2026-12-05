import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { builders } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { sellerProfileSchema } from "@/lib/validations";
import { requireSeller, readJson } from "@/lib/api-guards";
import { normalizeIndianMobile } from "@/lib/phone";

export const dynamic = "force-dynamic";

/**
 * Updates the signed-in seller's own profile.
 *
 * Only whitelisted fields are written — account type, verification status and
 * active flag can never be changed from here (admin only).
 *
 * Mobile number / email rules (accounts can log in with either):
 *  - An unchanged phone is saved exactly as it is, and the login mobile stays
 *    as it is (older accounts may have a landline, or a number shared with
 *    another account, and then keep logging in by email).
 *  - A changed phone must be a valid Indian mobile number not used by another
 *    account; it is stored normalised and becomes the login mobile.
 *  - Email is optional, but an account must always keep at least one way to
 *    log in (a login mobile or an email).
 */
export async function PUT(req: NextRequest) {
  try {
    const guard = await requireSeller();
    if (!guard.ok) return guard.response;

    const body = await readJson(req);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const parsed = sellerProfileSchema.safeParse(body);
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
    const email = data.email?.trim() ? data.email.toLowerCase().trim() : null;

    const [current] = await db
      .select({
        phone: builders.phone,
        mobileE164: builders.mobileE164,
      })
      .from(builders)
      .where(eq(builders.id, guard.session.id))
      .limit(1);
    if (!current) {
      return NextResponse.json(
        { success: false, error: "Account not found" },
        { status: 404 }
      );
    }

    // ── mobile number ────────────────────────────────────────
    const phoneInput = data.phone.trim();
    let phone = current.phone;
    let mobileE164: string | null = current.mobileE164;

    if (phoneInput !== current.phone.trim()) {
      const mobile = normalizeIndianMobile(phoneInput);
      if (!mobile) {
        return NextResponse.json(
          { success: false, error: "Enter a valid 10-digit Indian mobile number" },
          { status: 400 }
        );
      }
      const [mobileClash] = await db
        .select({ id: builders.id })
        .from(builders)
        .where(and(eq(builders.mobileE164, mobile), ne(builders.id, guard.session.id)))
        .limit(1);
      if (mobileClash) {
        return NextResponse.json(
          { success: false, error: "That mobile number is already used by another account" },
          { status: 409 }
        );
      }
      phone = mobile;
      mobileE164 = mobile;
    }

    // ── email ────────────────────────────────────────────────
    if (email) {
      const [clash] = await db
        .select({ id: builders.id })
        .from(builders)
        .where(and(eq(builders.email, email), ne(builders.id, guard.session.id)))
        .limit(1);

      if (clash) {
        return NextResponse.json(
          { success: false, error: "That email is already used by another account" },
          { status: 409 }
        );
      }
    } else if (!mobileE164) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Your account has no login mobile number, so your email is needed to log in. Please keep an email address.",
        },
        { status: 400 }
      );
    }

    await db
      .update(builders)
      .set({
        name: data.name.trim(),
        email,
        phone,
        mobileE164,
        companyName: data.companyName?.trim() || null,
        whatsappNumber: data.whatsappNumber?.trim() || null,
        locality: data.locality?.trim() || null,
        city: data.city?.trim() || null,
        description: data.description?.trim() || null,
        website: data.website?.trim() || null,
        address: data.address?.trim() || null,
        experienceYears: data.experienceYears ?? 0,
        projectsCount: data.projectsCount ?? 0,
        updatedAt: new Date(),
      })
      .where(eq(builders.id, guard.session.id));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Server error",
      },
      { status: 500 }
    );
  }
}
