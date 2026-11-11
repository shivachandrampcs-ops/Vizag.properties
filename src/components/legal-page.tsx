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

/**
 * One legal document (Privacy Policy or Terms & Conditions) rendered as a
 * section of the About page. Uses h2 / h3 so the page keeps its single h1.
 */
export function LegalDocumentSection({
  id,
  title,
  intro,
  sections,
}: {
  /** Anchor, e.g. "privacy-policy" -> /about#privacy-policy */
  id: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-32 py-12 md:py-16 border-t border-slate-200 bg-white"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <h2
          id={`${id}-heading`}
          className="text-2xl md:text-3xl font-bold text-slate-900"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Effective date: <Placeholder>Effective date</Placeholder> · Last
          updated: <Placeholder>Last updated date</Placeholder>
        </p>

        <div
          role="note"
          className="mt-6 flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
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

        <div className="mt-6 text-slate-700 leading-relaxed space-y-4">{intro}</div>

        <nav
          aria-label={`${title} contents`}
          className="mt-6 rounded-xl border border-slate-200 p-5"
        >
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

        <div className="mt-8 space-y-8">
          {sections.map((s, i) => (
            <div key={s.id} id={s.id} className="scroll-mt-32">
              <h3 className="text-lg md:text-xl font-bold text-slate-900">
                {i + 1}. {s.heading}
              </h3>
              <div className="mt-3 space-y-3 text-slate-700 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
                {s.body}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-10 text-sm">
          <a href="#about-top" className="font-semibold text-brand-600 hover:text-brand-700">
            Back to top
          </a>
        </p>
      </div>
    </section>
  );
}
