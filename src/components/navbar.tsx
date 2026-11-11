"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Phone,
  Home,
  Building2,
  Info,
  Mail,
  LogIn,
  ChevronDown,
  PlusCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, SITE_CONFIG } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/properties", label: "Properties", icon: Building2 },
  { href: "/about", label: "About", icon: Info },
  { href: "/contact", label: "Contact", icon: Mail },
];

/**
 * Items under "About". Privacy Policy and Terms & Conditions are sections of
 * the About page. The "About" link itself (href /about) is unchanged; the
 * sub-menu is extra and always present in the HTML (shown on hover / focus /
 * tap), so crawlers still see the same internal link.
 */
const aboutItems = [
  { href: "/about", label: "About Us" },
  { href: "/about#privacy-policy", label: "Privacy Policy" },
  { href: "/about#terms-and-conditions", label: "Terms & Conditions" },
];

const loginItems = [
  { href: "/login", label: "Seller Login (Builder / Owner / Agent)" },
  { href: "/login/admin", label: "Admin Login" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu / login dropdown whenever the route changes.
  // Adjusting state during render (rather than in an effect) avoids the
  // extra cascading render that a `useEffect([pathname])` would trigger.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
    setLoginOpen(false);
    setAboutOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200/80"
          : "bg-white border-b border-slate-100"
      )}
    >
      {/* Top bar */}
      <div className="bg-brand-950 text-white text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between h-9">
          <div className="hidden sm:flex items-center gap-5 text-slate-200">
            <span className="flex items-center gap-1.5">
              <Phone className="h-3 w-3" />
              <a href={`tel:${SITE_CONFIG.phoneRaw}`} className="hover:text-gold-400 transition-colors">
                {SITE_CONFIG.phone}
              </a>
            </span>
            <span className="hidden md:inline">
              📍 Visakhapatnam, Andhra Pradesh
            </span>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="hidden md:inline text-slate-200">
              Free Property Consultation
            </span>
            <a
              href={SITE_CONFIG.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold-400 hover:text-gold-500 font-medium"
            >
              WhatsApp Now
            </a>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <Home className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 leading-none">
                Vizag<span className="text-brand-600">Properties</span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium tracking-wider uppercase leading-none mt-1">
                Trusted Real Estate
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              const link = (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                    active
                      ? "text-brand-700 bg-brand-50"
                      : "text-slate-700 hover:text-brand-700 hover:bg-slate-50"
                  )}
                >
                  {item.label}
                </Link>
              );
              if (item.href !== "/about") return link;
              return (
                <div
                  key={item.href}
                  className="relative group flex items-center"
                  onMouseLeave={() => setAboutOpen(false)}
                >
                  {link}
                  <button
                    type="button"
                    onClick={() => setAboutOpen((v) => !v)}
                    className="-ml-2 p-1.5 rounded-md text-slate-500 hover:text-brand-700 hover:bg-slate-50"
                    aria-label="Show About menu"
                    aria-expanded={aboutOpen}
                    aria-controls="about-menu"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                  <div
                    id="about-menu"
                    className={cn(
                      "absolute left-0 top-full pt-2 w-56 transition-opacity duration-150",
                      aboutOpen
                        ? "visible opacity-100"
                        : "invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
                    )}
                  >
                    <div className="rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden">
                      {aboutItems.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setAboutOpen(false)}
                          className="flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-700 transition-colors"
                        >
                          <div className="h-2 w-2 rounded-full bg-brand-500" />
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="relative">
              <button
                onClick={() => setLoginOpen(!loginOpen)}
                onBlur={() => setTimeout(() => setLoginOpen(false), 150)}
                className="ml-2 px-4 py-2 text-sm font-medium rounded-lg text-slate-700 hover:text-brand-700 hover:bg-slate-50 transition-colors flex items-center gap-1"
              >
                <LogIn className="h-4 w-4" />
                Login
                <ChevronDown className="h-3 w-3" />
              </button>
              <AnimatePresence>
                {loginOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden"
                  >
                    {loginItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-700 transition-colors"
                      >
                        <div className="h-2 w-2 rounded-full bg-brand-500" />
                        {item.label}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-2">
            <Link
              href="/list-your-property"
              className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-gold-500 text-white hover:bg-gold-600 transition-colors flex items-center gap-2 shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              List Your Property
            </Link>
            <a
              href={`tel:${SITE_CONFIG.phoneRaw}`}
              className="px-4 py-2.5 text-sm font-semibold rounded-lg border-2 border-brand-600 text-brand-700 hover:bg-brand-50 transition-colors flex items-center gap-2"
            >
              <Phone className="h-4 w-4" />
              {SITE_CONFIG.phone}
            </a>
          </div>

          {/* Mobile button */}
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <div key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                        active
                          ? "text-brand-700 bg-brand-50"
                          : "text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                    {item.href === "/about" && (
                      <div className="ml-11 border-l border-slate-200">
                        {aboutItems.slice(1).map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setOpen(false)}
                            className="block px-4 py-2.5 text-sm text-slate-600 hover:text-brand-700 hover:bg-slate-50 rounded-r-lg"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="pt-2 mt-2 border-t border-slate-200">
                <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Login
                </div>
                {loginItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <LogIn className="h-4 w-4" />
                    {item.label}
                  </Link>
                ))}
              </div>
              <Link
                href="/list-your-property"
                className="mt-2 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-gold-500 text-white"
              >
                <PlusCircle className="h-4 w-4" />
                List Your Property
              </Link>
              <a
                href={`tel:${SITE_CONFIG.phoneRaw}`}
                className="mt-2 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-brand-600 text-white"
              >
                <Phone className="h-4 w-4" />
                Call {SITE_CONFIG.phone}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
