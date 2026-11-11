/**
 * Indian mobile number helpers - shared by the browser and the server.
 *
 * Accepted input (spaces, dots, hyphens and brackets are ignored):
 *   9876543210 · 09876543210 · 919876543210 · +91 98765 43210
 *
 * Canonical form: "+91" followed by the 10-digit number starting with 6-9,
 * e.g. "+919876543210". Migration 0003_auth_mobile_recovery.sql back-fills
 * existing accounts with the same rule, except that it skips numbers with a
 * leading 0 (indistinguishable from landlines such as 0891-2xxxxxx).
 *
 * (Approach adapted from the Arena AI branch `arena/862607a0`, extended to
 * accept the leading 0 used for domestic dialling.)
 */
export function normalizeIndianMobile(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const compact = value.trim().replace(/[\s().-]/g, "");
  if (!/^\+?\d+$/.test(compact)) return null;
  const digits = compact.replace(/^\+/, "");

  if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
  return null;
}

export function isValidIndianMobile(value: unknown): boolean {
  return normalizeIndianMobile(value) !== null;
}

/** "+919876543210" -> "+91 98765 43210" (display only). */
export function formatIndianMobile(e164: string): string {
  const national = e164.replace(/^\+91/, "");
  if (!/^\d{10}$/.test(national)) return e164;
  return `+91 ${national.slice(0, 5)} ${national.slice(5)}`;
}

/**
 * Decides whether a login identifier is an email address or a mobile number.
 * Anything containing "@" is treated as an email.
 */
export function parseLoginIdentifier(
  value: string
):
  | { kind: "email"; value: string }
  | { kind: "mobile"; value: string }
  | { kind: "invalid" } {
  const trimmed = value.trim();
  if (trimmed.includes("@")) {
    const email = trimmed.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? { kind: "email", value: email }
      : { kind: "invalid" };
  }
  const mobile = normalizeIndianMobile(trimmed);
  return mobile ? { kind: "mobile", value: mobile } : { kind: "invalid" };
}
