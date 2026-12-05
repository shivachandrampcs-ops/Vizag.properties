"use client";

import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { passwordStrength } from "@/lib/password-policy";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  invalid?: boolean;
};

/**
 * Password field with a show/hide toggle. Works with react-hook-form's
 * `register()` (ref + onChange are forwarded).
 */
export const PasswordInput = forwardRef<HTMLInputElement, Props>(
  function PasswordInput({ className, invalid, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <Lock
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={ref}
          type={visible ? "text" : "password"}
          className={cn(
            "w-full pl-10 pr-11 py-2.5 rounded-lg border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors",
            invalid ? "border-red-300" : "border-slate-300",
            className
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md text-slate-500 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    );
  }
);

const BAR_COLORS = ["bg-slate-200", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-green-600"];

/** Strength meter + hints shown under a new-password field. */
export function PasswordStrengthHint({ password }: { password: string }) {
  const { score, label, hints } = passwordStrength(password);
  if (!password) {
    return (
      <p className="mt-1.5 text-xs text-slate-500">
        At least 8 characters. Longer passwords with a mix of letters, numbers
        and symbols are stronger.
      </p>
    );
  }
  return (
    <div className="mt-1.5" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn("h-1.5 flex-1 rounded-full", i <= score ? BAR_COLORS[score] : BAR_COLORS[0])}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-600">
        Strength: <span className="font-semibold">{label}</span>
        {hints.length > 0 && <span className="text-slate-500"> · {hints[0]}</span>}
      </p>
    </div>
  );
}
