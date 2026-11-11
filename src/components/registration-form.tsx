"use client";

import { useState } from "react";
import Link from "next/link";
import { LEGAL_PAGES_PUBLISHED } from "@/lib/constants";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registrationSchema,
  type RegistrationInput,
} from "@/lib/validations";
import { cn, VIZAG_LOCATIONS } from "@/lib/utils";
import {
  AlertCircle,
  Loader2,
  UserRound,
  Building2,
} from "lucide-react";
import { PUBLISHER_TYPES, PUBLISHER_TYPE_LABEL } from "@/lib/publishers";
import { PasswordInput, PasswordStrengthHint } from "@/components/password-input";

export function RegistrationForm({
  defaultAccountType = "owner",
}: {
  defaultAccountType?: RegistrationInput["accountType"];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [accountType, setAccountType] =
    useState<RegistrationInput["accountType"]>(defaultAccountType);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      accountType: defaultAccountType,
      fullName: "",
      companyName: "",
      email: "",
      mobile: "",
      whatsapp: "",
      password: "",
      confirmPassword: "",
      city: "Visakhapatnam",
      locality: "",
      address: "",
    },
  });

  const password = useWatch({ control, name: "password" }) ?? "";

  async function onSubmit(data: RegistrationInput) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Could not create your account");
      }
      router.push("/dashboard/seller");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Account type */}
      <div>
        <Label required>I am a</Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PUBLISHER_TYPES.map((type) => {
            const active = accountType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setAccountType(type);
                  setValue("accountType", type, { shouldValidate: true });
                }}
                className={cn(
                  "flex items-center gap-2 rounded-xl border-2 p-3 text-left transition-colors",
                  active
                    ? "border-brand-600 bg-brand-50"
                    : "border-slate-200 hover:border-slate-300"
                )}
              >
                {type === "builder" ? (
                  <Building2
                    className={cn(
                      "h-5 w-5",
                      active ? "text-brand-600" : "text-slate-400"
                    )}
                  />
                ) : (
                  <UserRound
                    className={cn(
                      "h-5 w-5",
                      active ? "text-brand-600" : "text-slate-400"
                    )}
                  />
                )}
                <span
                  className={cn(
                    "text-sm font-semibold",
                    active ? "text-brand-700" : "text-slate-700"
                  )}
                >
                  {PUBLISHER_TYPE_LABEL[type]}
                </span>
              </button>
            );
          })}
        </div>
        {errors.accountType && (
          <p className="mt-1 text-xs text-red-600">
            {errors.accountType.message as string}
          </p>
        )}
      </div>

      {/* Name + company */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label required>Full Name</Label>
          <input
            type="text"
            autoComplete="name"
            {...register("fullName")}
            className={cn(inputClass, errors.fullName && "border-red-300")}
            placeholder="Ravi Kumar"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">
              {errors.fullName.message as string}
            </p>
          )}
        </div>
        <div>
          <Label>
            {accountType === "owner" ? "Company (optional)" : "Company / Business Name"}
          </Label>
          <input
            type="text"
            autoComplete="organization"
            {...register("companyName")}
            className={cn(inputClass, errors.companyName && "border-red-300")}
            placeholder={
              accountType === "builder"
                ? "Sravanthi Constructions"
                : accountType === "agent"
                ? "Vizag Realty"
                : "Optional"
            }
          />
          {errors.companyName && (
            <p className="mt-1 text-xs text-red-600">
              {errors.companyName.message as string}
            </p>
          )}
        </div>
      </div>

      {/* Contact */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label required>Mobile Number</Label>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...register("mobile")}
            aria-invalid={Boolean(errors.mobile)}
            className={cn(inputClass, errors.mobile && "border-red-300")}
            placeholder="98765 43210"
          />
          {errors.mobile ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.mobile.message as string}
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              You&apos;ll use this number to log in.
            </p>
          )}
        </div>
        <div>
          <Label>Email (optional)</Label>
          <input
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            className={cn(inputClass, errors.email && "border-red-300")}
            placeholder="you@example.com"
          />
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.email.message as string}
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              Add an email to be able to reset a forgotten password.
            </p>
          )}
        </div>
        <div>
          <Label>WhatsApp Number</Label>
          <input
            type="tel"
            inputMode="tel"
            {...register("whatsapp")}
            className={inputClass}
            placeholder="Same as mobile if empty"
          />
          {errors.whatsapp && (
            <p className="mt-1 text-xs text-red-600">
              {errors.whatsapp.message as string}
            </p>
          )}
        </div>
        <div>
          <Label>Locality</Label>
          <select {...register("locality")} className={inputClass}>
            <option value="">Select locality (optional)</option>
            {VIZAG_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Address */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>City</Label>
          <input type="text" {...register("city")} className={inputClass} />
        </div>
        <div>
          <Label>Address</Label>
          <input
            type="text"
            autoComplete="street-address"
            {...register("address")}
            className={inputClass}
            placeholder="Door no, street, area"
          />
        </div>
      </div>

      {/* Password */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label required>Password</Label>
          <PasswordInput
            autoComplete="new-password"
            placeholder="At least 8 characters"
            invalid={Boolean(errors.password)}
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message as string}
            </p>
          ) : (
            <PasswordStrengthHint password={password} />
          )}
        </div>
        <div>
          <Label required>Confirm Password</Label>
          <PasswordInput
            autoComplete="new-password"
            placeholder="Re-enter your password"
            invalid={Boolean(errors.confirmPassword)}
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.confirmPassword.message as string}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating your account...
          </>
        ) : (
          "Create Account & Continue"
        )}
      </button>

      <p className="text-xs text-slate-500 text-center">
        By creating an account you agree that submitted properties will be
        reviewed by the Vizag Properties team before going live.
      </p>
      {LEGAL_PAGES_PUBLISHED && (
      <p className="text-xs text-slate-500 text-center">
        You also agree to our{" "}
        <Link href="/about#privacy-policy" className="underline hover:text-brand-600">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/about#terms-and-conditions" className="underline hover:text-brand-600">
          Terms &amp; Conditions
        </Link>
        .
      </p>
      )}
    </form>
  );
}

function Label({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}
