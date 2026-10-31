import Link from "next/link";
import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

export type LegalSection = {
  id: string;
  heading: string;
  body: ReactNode;
};

/**
 * Placeholder for details that must be supplied before publication
 * (company name, address, grievance officer, ...). Rendered highlighted so it
 * cannot be missed during legal review.
 */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded bg-amber-100 px-1 text-amber-900">
      [{children}]
    </mark>
  );
}

/** Shared layout for the Privacy Policy and Terms & Conditions drafts. */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-50 to-white border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-4">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-700">{title}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Effective date: <Placeholder>Effective date</Placeholder> · Last
            updated: <Placeholder>Last updated date</Placeholder>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div
          role="note"
          className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertTriangle className="h-5 w-5 flex-shrink-0 text-amber-600" aria-hidden="true" />
          <div>
            <p className="font-semibold">Draft — pending legal review</p>
            <p className="mt-1">
              This document has not yet been reviewed by a qualified legal
              professional and may change. Text shown in{" "}
              <Placeholder>brackets</Placeholder> still has to be completed.
            </p>
          </div>
        </div>

        <div className="mt-8 text-slate-700 leading-relaxed space-y-4">{intro}</div>

        <nav aria-label="Contents" className="mt-8 rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-semibold text-slate-900">Contents</p>
          <ol className="mt-3 grid gap-1.5 sm:grid-cols-2 text-sm list-decimal list-inside">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-brand-600 hover:text-brand-700">
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-32">
              <h2 className="text-xl font-bold text-slate-900">
                {i + 1}. {s.heading}
              </h2>
              <div className="mt-3 space-y-3 text-slate-700 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
