/**
 * Password rules for NEW passwords (registration, reset, change).
 *
 * Existing passwords are never re-validated at login, so accounts created under
 * the older 6-character rule keep working.
 *
 * bcrypt only uses the first 72 bytes of a password, so longer passwords are
 * rejected instead of being silently truncated.
 */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72;

export function passwordByteLength(password: string): number {
  return new TextEncoder().encode(password).length;
}

export type PasswordStrength = {
  /** 0 (empty) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
  label: "" | "Too short" | "Weak" | "Fair" | "Good" | "Strong";
  /** Short, actionable suggestions. */
  hints: string[];
};

const COMMON = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "iloveyou",
  "admin123",
  "welcome123",
  "vizag123",
  "abcd1234",
]);

/** Guidance only - the hard rules are length and the 72-byte limit. */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: "", hints: [] };
  const hints: string[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) {
    return {
      score: 1,
      label: "Too short",
      hints: [`Use at least ${PASSWORD_MIN_LENGTH} characters.`],
    };
  }

  let variety = 0;
  if (/[a-z]/.test(password)) variety++;
  if (/[A-Z]/.test(password)) variety++;
  if (/\d/.test(password)) variety++;
  if (/[^A-Za-z0-9]/.test(password)) variety++;

  let score = 1;
  if (password.length >= 10) score++;
  if (password.length >= 14) score++;
  if (variety >= 3) score++;
  if (variety <= 1) score--;
  if (COMMON.has(password.toLowerCase()) || /^(.)\1+$/.test(password)) {
    score = 1;
    hints.push("Avoid common or repeated passwords.");
  }
  if (password.length < 12) hints.push("Longer is stronger - 12+ characters.");
  if (variety < 3) hints.push("Mix letters, numbers and symbols.");

  const clamped = Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
  const label = (["Weak", "Fair", "Good", "Strong"] as const)[clamped - 1];
  return { score: clamped, label, hints };
}
