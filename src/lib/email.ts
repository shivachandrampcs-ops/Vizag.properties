import { SITE_CONFIG } from "./utils";

/**
 * Transactional email via the Resend HTTP API (free tier, no SDK dependency).
 *
 * Configuration (server-side only, never exposed to the browser):
 *   RESEND_API_KEY  send-only API key
 *   EMAIL_FROM      verified sender, e.g. "Vizag Properties <no-reply@mail.vizag.properties>"
 *
 * When either is missing, nothing is sent: the attempt is logged as
 * "not configured" (without the recipient or any token) and the caller gets
 * `{ delivered: false }`. Nothing pretends an email went out.
 */

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export type EmailResult =
  | { delivered: true }
  | { delivered: false; reason: "not_configured" | "provider_error" };

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail(
  message: EmailMessage,
  /** Short label for logs, e.g. "password_reset". Never the recipient. */
  purpose: string
): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn(`[email:${purpose}] not sent - email provider is not configured`);
    return { delivered: false, reason: "not_configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Status only - the response body can echo the recipient.
      console.error(`[email:${purpose}] provider rejected the request (HTTP ${res.status})`);
      return { delivered: false, reason: "provider_error" };
    }
    return { delivered: true };
  } catch (err) {
    console.error(
      `[email:${purpose}] request failed: ${err instanceof Error ? err.name : "unknown error"}`
    );
    return { delivered: false, reason: "provider_error" };
  }
}

/**
 * Base URL for links in emails. Taken from configuration, never from the
 * request's Host header (which an attacker could spoof to steal reset tokens).
 * APP_BASE_URL lets a Vercel Preview point links at the preview deployment.
 */
export function appBaseUrl(): string {
  const configured = process.env.APP_BASE_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:" || url.hostname === "localhost") {
        return url.origin;
      }
    } catch {
      // fall back below
    }
  }
  return SITE_CONFIG.url;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function passwordResetEmail(name: string, link: string, minutes: number): Omit<EmailMessage, "to"> {
  const safeName = escapeHtml(name || "there");
  const safeLink = escapeHtml(link);
  return {
    subject: "Reset your Vizag Properties password",
    text: [
      `Hello ${name || "there"},`,
      "",
      "We received a request to reset the password for your Vizag Properties account.",
      `Open this link within ${minutes} minutes to choose a new password:`,
      link,
      "",
      "The link works once. If you did not ask for this, ignore this email - your password stays the same.",
      "",
      `Vizag Properties · ${SITE_CONFIG.phone}`,
    ].join("\n"),
    html: `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.5">
<p>Hello ${safeName},</p>
<p>We received a request to reset the password for your Vizag Properties account.</p>
<p><a href="${safeLink}" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
<p style="font-size:14px;color:#475569">This link expires in ${minutes} minutes and works once. If the button does not work, copy this address into your browser:<br><span style="word-break:break-all">${safeLink}</span></p>
<p style="font-size:14px;color:#475569">If you did not ask for this, ignore this email - your password stays the same.</p>
<p style="font-size:13px;color:#64748b">Vizag Properties · ${escapeHtml(SITE_CONFIG.phone)}</p>
</body></html>`,
  };
}
