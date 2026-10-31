"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { searchLocalities } from "@/lib/localities";

/** Searchable A–Z list of localities, each linking to its filtered listings. */
export function LocalityDirectory() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchLocalities(query), [query]);

  const groups = useMemo(() => {
    const byLetter = new Map<string, string[]>();
    for (const name of results) {
      const letter = name.charAt(0).toUpperCase();
      byLetter.set(letter, [...(byLetter.get(letter) ?? []), name]);
    }
    return [...byLetter.entries()];
  }, [results]);

  return (
    <div>
      <div className="relative max-w-md">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="locality-search" className="sr-only">
          Search localities
        </label>
        <input
          id="locality-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a locality, e.g. Bheemili or MVP"
          autoComplete="off"
          className="w-full pl-10 pr-3 py-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
        />
      </div>
      <p className="mt-3 text-sm text-slate-500" aria-live="polite">
        {results.length} {results.length === 1 ? "locality" : "localities"}
      </p>

      {groups.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          <p className="text-slate-700 font-medium">
            No locality matches &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try another spelling, or{" "}
            <Link
              href={`/properties?search=${encodeURIComponent(query)}`}
              className="text-brand-600 hover:text-brand-700 font-medium"
            >
              search all properties
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {groups.map(([letter, names]) => (
            <section key={letter} aria-labelledby={`localities-${letter}`}>
              <h2
                id={`localities-${letter}`}
                className="text-sm font-bold text-brand-600 uppercase tracking-wider"
              >
                {letter}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2.5">
                {names.map((name) => (
                  <li key={name}>
                    <Link
                      href={`/properties?location=${encodeURIComponent(name)}`}
                      className="inline-flex items-center min-h-11 px-4 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-700 shadow-sm hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-colors"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
