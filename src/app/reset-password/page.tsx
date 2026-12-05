import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, KeyRound } from "lucide-react";
import { ResetPasswordForm } from "@/components/reset-password-form";
import { isResetTokenValid } from "@/lib/password-reset";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Reset Password | Vizag Properties",
  description: "Choose a new password for your Vizag Properties account.",
  robots: { index: false, follow: false },
  // The reset token is in the URL - never send it to other sites as a referrer.
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : "";
  // Checking validity does not consume the token, so email link scanners that
  // open the link cannot use it up.
  const valid = token ? await isResetTokenValid(token) : false;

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
              Choose a new password
            </h1>
          </div>
          <div className="mt-6">
            {valid ? (
              <ResetPasswordForm token={token} />
            ) : (
              <div className="space-y-4">
                <div
                  role="alert"
                  className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex items-start gap-2"
                >
                  <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-amber-900">
                    This reset link is invalid, has already been used or has
                    expired. Reset links work once and expire after 30 minutes.
                  </p>
                </div>
                <Link
                  href="/forgot-password"
                  className="w-full inline-flex items-center justify-center px-5 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
                >
                  Request a new link
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
