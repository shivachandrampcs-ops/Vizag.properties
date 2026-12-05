import { describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
  parseLoginIdentifier,
} from "./phone";
import {
  PASSWORD_MAX_BYTES,
  passwordByteLength,
  passwordStrength,
} from "./password-policy";
import {
  DUMMY_HASH,
  generateResetToken,
  hashResetToken,
  isSellerSessionCurrent,
  rateLimitKey,
} from "./auth-crypto";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registrationSchema,
  resetPasswordSchema,
  sellerLoginSchema,
  sellerProfileSchema,
  propertySchema,
} from "./validations";
import { areaUnitForType, propertyTypeLabel } from "./utils";

// ── Indian mobile numbers ────────────────────────────────────

describe("normalizeIndianMobile", () => {
  it.each([
    ["9876543210", "+919876543210"],
    ["98765 43210", "+919876543210"],
    ["98765-43210", "+919876543210"],
    ["(98765) 43210", "+919876543210"],
    ["+91 98765 43210", "+919876543210"],
    ["+919876543210", "+919876543210"],
    ["919876543210", "+919876543210"],
    ["09876543210", "+919876543210"],
    ["  6000000000 ", "+916000000000"],
    ["7702434892", "+917702434892"],
  ])("normalises %s", (input, expected) => {
    expect(normalizeIndianMobile(input)).toBe(expected);
  });

  it.each([
    "",
    "12345",
    "5876543210", // must start with 6-9
    "98765432101", // 11 digits without a 0 / 91 prefix
    "+1 202 555 0143",
    "+92 9876543210",
    "98765abcde",
    "9876543210 ext 2",
  ])("rejects %s", (input) => {
    expect(normalizeIndianMobile(input)).toBeNull();
    expect(isValidIndianMobile(input)).toBe(false);
  });

  it("accepts a leading 0 typed into a mobile field (the backfill skips this form)", () => {
    // 0891-2345678 is a Vizag landline but has the same digits as 0 + a mobile
    // number. Typed into a field labelled "Mobile" it is taken as a mobile;
    // migration 0003 deliberately does NOT back-fill numbers with a leading 0.
    expect(normalizeIndianMobile("0891-2345678")).toBe("+918912345678");
  });

  it("rejects non-strings", () => {
    expect(normalizeIndianMobile(undefined)).toBeNull();
    expect(normalizeIndianMobile(9876543210)).toBeNull();
  });

  it("formats for display", () => {
    expect(formatIndianMobile("+919876543210")).toBe("+91 98765 43210");
  });
});

describe("parseLoginIdentifier", () => {
  it("treats anything with @ as an email, lower-cased", () => {
    expect(parseLoginIdentifier("  Ravi@Example.COM ")).toEqual({
      kind: "email",
      value: "ravi@example.com",
    });
  });
  it("normalises mobile numbers", () => {
    expect(parseLoginIdentifier("098765 43210")).toEqual({
      kind: "mobile",
      value: "+919876543210",
    });
  });
  it("rejects anything else", () => {
    expect(parseLoginIdentifier("ravi")).toEqual({ kind: "invalid" });
    expect(parseLoginIdentifier("ravi@")).toEqual({ kind: "invalid" });
    expect(parseLoginIdentifier("12345")).toEqual({ kind: "invalid" });
  });
});

// ── Validation schemas ───────────────────────────────────────

const validRegistration = {
  accountType: "owner" as const,
  fullName: "Ravi Kumar",
  companyName: "",
  email: "",
  mobile: "98765 43210",
  whatsapp: "",
  password: "Str0ng-pass",
  confirmPassword: "Str0ng-pass",
  city: "Visakhapatnam",
  locality: "",
  address: "",
};

describe("registrationSchema", () => {
  it("accepts a mobile-only registration (email optional)", () => {
    expect(registrationSchema.safeParse(validRegistration).success).toBe(true);
  });
  it("accepts a valid optional email", () => {
    expect(
      registrationSchema.safeParse({ ...validRegistration, email: "ravi@example.com" }).success
    ).toBe(true);
  });
  it("rejects an invalid email when one is given", () => {
    expect(
      registrationSchema.safeParse({ ...validRegistration, email: "not-an-email" }).success
    ).toBe(false);
  });
  it("requires a valid Indian mobile number", () => {
    for (const mobile of ["", "12345", "5876543210", "+1 202 555 0143"]) {
      const r = registrationSchema.safeParse({ ...validRegistration, mobile });
      expect(r.success).toBe(false);
    }
  });
  it("enforces new-password rules", () => {
    const short = registrationSchema.safeParse({
      ...validRegistration,
      password: "short",
      confirmPassword: "short",
    });
    expect(short.success).toBe(false);
    const mismatch = registrationSchema.safeParse({
      ...validRegistration,
      confirmPassword: "different-1",
    });
    expect(mismatch.success).toBe(false);
  });
  it("rejects passwords longer than bcrypt's 72-byte limit", () => {
    const long = "a".repeat(73);
    expect(
      registrationSchema.safeParse({ ...validRegistration, password: long, confirmPassword: long })
        .success
    ).toBe(false);
    // 24 three-byte characters = 72 bytes: allowed; 25 = 75 bytes: rejected.
    const ok = "అ".repeat(24);
    expect(passwordByteLength(ok)).toBe(PASSWORD_MAX_BYTES);
    expect(
      registrationSchema.safeParse({ ...validRegistration, password: ok, confirmPassword: ok })
        .success
    ).toBe(true);
    const tooLong = "అ".repeat(25);
    expect(
      registrationSchema.safeParse({ ...validRegistration, password: tooLong, confirmPassword: tooLong })
        .success
    ).toBe(false);
  });
});

describe("login schemas", () => {
  it("seller login accepts a mobile number or an email", () => {
    expect(sellerLoginSchema.safeParse({ identifier: "9876543210", password: "x" }).success).toBe(true);
    expect(sellerLoginSchema.safeParse({ identifier: "a@b.co", password: "x" }).success).toBe(true);
    expect(sellerLoginSchema.safeParse({ identifier: "12345", password: "x" }).success).toBe(false);
    expect(sellerLoginSchema.safeParse({ identifier: "9876543210", password: "" }).success).toBe(false);
  });
  it("does not apply new-password rules at login (old 6-character passwords keep working)", () => {
    expect(sellerLoginSchema.safeParse({ identifier: "a@b.co", password: "abc123" }).success).toBe(true);
  });
  it("admin login stays email-only and unchanged", () => {
    expect(loginSchema.safeParse({ email: "admin@example.com", password: "secret1" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "9876543210", password: "secret1" }).success).toBe(false);
  });
});

describe("password recovery schemas", () => {
  it("forgot password requires a valid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "9876543210" }).success).toBe(false);
  });
  it("reset requires a token, a valid new password and a match", () => {
    const token = generateResetToken();
    expect(
      resetPasswordSchema.safeParse({ token, password: "Str0ng-pass", confirmPassword: "Str0ng-pass" })
        .success
    ).toBe(true);
    expect(
      resetPasswordSchema.safeParse({ token: "short", password: "Str0ng-pass", confirmPassword: "Str0ng-pass" })
        .success
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({ token, password: "Str0ng-pass", confirmPassword: "nope-nope" })
        .success
    ).toBe(false);
  });
  it("change password requires a different new password", () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "old-password",
        newPassword: "Str0ng-pass",
        confirmPassword: "Str0ng-pass",
      }).success
    ).toBe(true);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: "Str0ng-pass",
        newPassword: "Str0ng-pass",
        confirmPassword: "Str0ng-pass",
      }).success
    ).toBe(false);
  });
});

describe("seller profile schema", () => {
  const base = { name: "Ravi Kumar", phone: "9876543210" };
  it("email is optional", () => {
    expect(sellerProfileSchema.safeParse({ ...base, email: "" }).success).toBe(true);
    expect(sellerProfileSchema.safeParse({ ...base }).success).toBe(true);
    expect(sellerProfileSchema.safeParse({ ...base, email: "bad" }).success).toBe(false);
  });
  it("still accepts older free-text phone values (the server decides)", () => {
    expect(sellerProfileSchema.safeParse({ ...base, phone: "0891 2345678" }).success).toBe(true);
  });
});

// ── Tokens, hashing, sessions ────────────────────────────────

describe("reset tokens", () => {
  it("are 256-bit, URL-safe and unique", () => {
    const tokens = new Set(Array.from({ length: 200 }, () => generateResetToken()));
    expect(tokens.size).toBe(200);
    for (const t of tokens) expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
  it("are stored only as a SHA-256 hex digest", () => {
    const token = generateResetToken();
    const hash = hashResetToken(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
    expect(hashResetToken(token)).toBe(hash);
    expect(hashResetToken(generateResetToken())).not.toBe(hash);
  });
});

describe("rate-limit keys", () => {
  it("never contain the raw identity", () => {
    const key = rateLimitKey("login-builder", "+919876543210");
    expect(key.startsWith("login-builder:")).toBe(true);
    expect(key).not.toContain("9876543210");
    expect(key.length).toBeLessThanOrEqual(100);
  });
  it("are stable, case-insensitive and scoped", () => {
    expect(rateLimitKey("forgot-email", "A@B.co")).toBe(rateLimitKey("forgot-email", "a@b.co "));
    expect(rateLimitKey("forgot-email", "a@b.co")).not.toBe(rateLimitKey("login-builder", "a@b.co"));
  });
});

describe("dummy bcrypt hash (timing equalisation)", () => {
  it("is a real cost-10 bcrypt hash that matches nothing", async () => {
    expect(DUMMY_HASH).toMatch(/^\$2[aby]\$10\$[./A-Za-z0-9]{53}$/);
    expect(await bcrypt.compare("password", DUMMY_HASH)).toBe(false);
    expect(await bcrypt.compare("", DUMMY_HASH)).toBe(false);
  });
});

describe("session versions", () => {
  it("keeps sessions issued before the migration valid (no version = 0)", () => {
    expect(isSellerSessionCurrent({}, { isActive: true, sessionVersion: 0 })).toBe(true);
  });
  it("revokes sessions after a password change / reset", () => {
    expect(isSellerSessionCurrent({ sv: 0 }, { isActive: true, sessionVersion: 1 })).toBe(false);
    expect(isSellerSessionCurrent({ sv: 1 }, { isActive: true, sessionVersion: 1 })).toBe(true);
  });
  it("rejects inactive accounts", () => {
    expect(isSellerSessionCurrent({ sv: 0 }, { isActive: false, sessionVersion: 0 })).toBe(false);
    expect(isSellerSessionCurrent({ sv: 0 }, { isActive: null, sessionVersion: 0 })).toBe(false);
  });
});

describe("password strength guidance", () => {
  it("rates passwords", () => {
    expect(passwordStrength("").score).toBe(0);
    expect(passwordStrength("abc").label).toBe("Too short");
    expect(passwordStrength("password123").label).toBe("Weak");
    expect(passwordStrength("Correct-Horse-9-Battery").label).toBe("Strong");
  });
});

// ── Area units (approved rules) ──────────────────────────────

describe("area units by property type", () => {
  it("plots and commercial land use square yards", () => {
    expect(areaUnitForType("plot")).toBe("sqyd");
    expect(areaUnitForType("commercial_land")).toBe("sqyd");
  });
  it("flats, penthouses, villas, houses and commercial buildings use square feet", () => {
    for (const t of ["apartment", "penthouse", "villa", "independent_house", "commercial"]) {
      expect(areaUnitForType(t)).toBe("sqft");
    }
  });
  it("commercial land is a valid listing type with a label", () => {
    expect(propertyTypeLabel("commercial_land")).toBe("Commercial Land");
    expect(propertySchema.shape.propertyType.safeParse("commercial_land").success).toBe(true);
  });
});

// ── Email provider gate ──────────────────────────────────────

describe("email provider configuration", () => {
  it("is only 'configured' when both RESEND_API_KEY and EMAIL_FROM are set", async () => {
    const { emailConfigured } = await import("./email");
    const saved = { key: process.env.RESEND_API_KEY, from: process.env.EMAIL_FROM };
    try {
      delete process.env.RESEND_API_KEY;
      delete process.env.EMAIL_FROM;
      expect(emailConfigured()).toBe(false);
      process.env.RESEND_API_KEY = "test-key";
      expect(emailConfigured()).toBe(false);
      process.env.EMAIL_FROM = "Test <no-reply@example.com>";
      expect(emailConfigured()).toBe(true);
    } finally {
      if (saved.key === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = saved.key;
      if (saved.from === undefined) delete process.env.EMAIL_FROM; else process.env.EMAIL_FROM = saved.from;
    }
  });

  it("sendEmail does not send and reports not_configured without a provider", async () => {
    const { sendEmail } = await import("./email");
    const saved = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
      const r = await sendEmail({ to: "a@b.co", subject: "s", text: "t", html: "h" }, "test");
      expect(r).toEqual({ delivered: false, reason: "not_configured" });
    } finally {
      if (saved !== undefined) process.env.RESEND_API_KEY = saved;
    }
  });
});

// ── Older land listings saved in sqft (display-only equivalent) ──

describe("landSqydEquivalent", () => {
  it("adds the sq-yard equivalent for plots / commercial land saved in sqft", async () => {
    const { landSqydEquivalent } = await import("./utils");
    expect(landSqydEquivalent(1800, "sqft", "plot")).toBe("≈ 200 sq yards");
    expect(landSqydEquivalent(2700, "sqft", "commercial_land")).toBe("≈ 300 sq yards");
    expect(landSqydEquivalent(1000, "sqft", "plot")).toBe("≈ 111.1 sq yards");
  });
  it("adds nothing for listings already in sq yards or for buildings", async () => {
    const { landSqydEquivalent } = await import("./utils");
    expect(landSqydEquivalent(200, "sqyd", "plot")).toBeNull();
    for (const t of ["apartment", "villa", "independent_house", "commercial", "penthouse"]) {
      expect(landSqydEquivalent(1200, "sqft", t)).toBeNull();
    }
  });
});
