import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, KeyRound, Phone, MessageCircle } from "lucide-react";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { SITE_CONFIG } from "@/lib/utils";
import { emailConfigured } from "@/lib/email";

// Decided per request: shows the form only when an email provider is set up.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Forgot Password | Vizag Properties",
  description: "Reset the password for your Vizag Properties seller account.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  const canSendEmail = emailConfigured();
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="w-full max-w-md">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-600 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xl p-6 sm:p-8">
          <div className="text-center">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white flex items-center justify-center shadow-lg">
              <KeyRound className="h-7 w-7" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Forgot your password?
            </h1>
            {canSendEmail && (
              <p className="mt-1 text-sm text-slate-600">
                Enter the email address on your account and we&apos;ll send you a
                link to choose a new password.
              </p>
            )}
          </div>
          <div className="mt-6">
            {canSendEmail ? (
              <ForgotPasswordForm />
            ) : (
              <div
                role="status"
                className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex items-start gap-2"
              >
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-amber-900">
                  <p className="font-semibold">
                    Password reset by email is not available yet
                  </p>
                  <p className="mt-1">
                    Please call or WhatsApp the Vizag Properties team from your
                    registered mobile number and we&apos;ll help you regain
                    access to your account. We will never ask for your password.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">
            {canSendEmail ? "No email address on your account?" : "Contact us"}
          </p>
          {canSendEmail && (
            <p className="mt-1">
              Password reset by email only works for accounts with a registered
              email. If you signed up with your mobile number only, contact our
              team from your registered mobile number and we&apos;ll help you
              recover your account. We will never ask for your password.
            </p>
          )}
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <a
              href={`tel:${SITE_CONFIG.phoneRaw}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Phone className="h-4 w-4" />
              Call {SITE_CONFIG.phone}
            </a>
            <a
              href={SITE_CONFIG.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 font-semibold text-slate-800 hover:bg-slate-50"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
