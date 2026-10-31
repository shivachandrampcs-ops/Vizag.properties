import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { LocalityDirectory } from "@/components/locality-directory";
import { VIZAG_LOCALITIES } from "@/lib/localities";
import { SITE_CONFIG } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Localities in Visakhapatnam | Find Property by Area in Vizag",
  description: `Browse ${VIZAG_LOCALITIES.length}+ localities in and around Visakhapatnam - Madhurawada, MVP Colony, Seethammadhara, Gajuwaka, Rushikonda, Yendada, Pendurthi, Bheemunipatnam and more. Find apartments, villas, plots and commercial properties by area in Vizag.`,
  // noindex for now: most localities have no listings yet (thin-content risk).
  // Remove this and re-add the sitemap entry once there are enough listings.
  robots: { index: false, follow: true },
  alternates: {
    canonical: `${SITE_CONFIG.url}/localities`,
  },
  openGraph: {
    title: "Localities in Visakhapatnam | Vizag Properties",
    description:
      "Find apartments, villas, plots and commercial properties by locality in Vizag.",
    url: `${SITE_CONFIG.url}/localities`,
    type: "website",
  },
};

export default function LocalitiesPage() {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-50 to-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-4">
            <Link href="/" className="hover:text-brand-600">
              Home
            </Link>
            <span>/</span>
            <span className="text-slate-700">Localities</span>
          </nav>
          <div className="flex items-center gap-2 text-sm font-semibold text-brand-600 uppercase tracking-wider">
            <MapPin className="h-4 w-4" />
            Explore Vizag
          </div>
          <h1 className="mt-2 text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900">
            Localities in Visakhapatnam
          </h1>
          <p className="mt-3 text-slate-600 max-w-2xl">
            Pick an area to see the apartments, villas, plots and
            commercial properties listed there.
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LocalityDirectory />
        </div>
      </section>
    </>
  );
}
