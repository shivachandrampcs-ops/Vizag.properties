"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/validations";
import { PasswordInput, PasswordStrengthHint } from "@/components/password-input";

/** "Change password" section for signed-in sellers (account settings). */
export function ChangePasswordForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const newPassword = useWatch({ control, name: "newPassword" }) ?? "";

  async function onSubmit(data: ChangePasswordInput) {
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not change your password");
      }
      setSuccess(true);
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-2xl bg-white border border-slate-200 p-5 md:p-6 space-y-4"
      aria-labelledby="change-password-heading"
    >
      <div className="flex items-center gap-2">
        <KeyRound className="h-5 w-5 text-brand-600" aria-hidden="true" />
        <h2 id="change-password-heading" className="text-lg font-bold text-slate-900">
          Change password
        </h2>
      </div>
      <p className="text-sm text-slate-600 -mt-2">
        Other devices signed in to your account will be signed out.
      </p>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
      {success && (
        <div role="status" className="rounded-lg bg-green-50 border border-green-200 p-3 flex items-start gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-green-700 font-medium">
            Password changed. Other devices have been signed out.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="currentPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
            Current password
          </label>
          <PasswordInput
            id="currentPassword"
            autoComplete="current-password"
            invalid={Boolean(errors.currentPassword)}
            aria-invalid={Boolean(errors.currentPassword)}
            {...register("currentPassword")}
          />
          {errors.currentPassword && (
            <p className="mt-1 text-xs text-red-600">{errors.currentPassword.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
            New password
          </label>
          <PasswordInput
            id="newPassword"
            autoComplete="new-password"
            invalid={Boolean(errors.newPassword)}
            aria-invalid={Boolean(errors.newPassword)}
            {...register("newPassword")}
          />
          {errors.newPassword ? (
            <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>
          ) : (
            <PasswordStrengthHint password={newPassword} />
          )}
        </div>
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
            Confirm new password
          </label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            invalid={Boolean(errors.confirmPassword)}
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60 w-full sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Change password"
          )}
        </button>
      </div>
    </form>
  );
}
