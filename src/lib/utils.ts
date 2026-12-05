import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { VIZAG_LOCALITIES } from "./localities";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  if (price >= 10000000) {
    const cr = price / 10000000;
    return `₹ ${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (price >= 100000) {
    const l = price / 100000;
    return `₹ ${l % 1 === 0 ? l.toFixed(0) : l.toFixed(2)} L`;
  }
  if (price >= 1000) {
    return `₹ ${(price / 1000).toFixed(0)} K`;
  }
  return `₹ ${price.toLocaleString("en-IN")}`;
}

export function formatPriceFull(price: number): string {
  return `₹ ${price.toLocaleString("en-IN")}`;
}

export type AreaUnit = "sqft" | "sqyd";

/** Property types whose area is quoted in square yards (land). */
export const SQYD_PROPERTY_TYPES: readonly string[] = ["plot", "commercial_land"];

/**
 * Area unit by property type (approved rules):
 *   Plot / open plot, commercial land          -> square yards
 *   Flat / apartment, penthouse, villa,
 *   independent house, commercial building     -> square feet
 */
export function areaUnitForType(propertyType: string): AreaUnit {
  return SQYD_PROPERTY_TYPES.includes(propertyType) ? "sqyd" : "sqft";
}

/** Short unit label. "sqft" is kept exactly as before (SEO-visible text). */
export function areaUnitLabel(unit: AreaUnit | null | undefined): string {
  return unit === "sqyd" ? "sq yards" : "sqft";
}

/** Singular form for prices: "per sqft" / "per sq yard". */
export function areaUnitSingular(unit: AreaUnit | null | undefined): string {
  return unit === "sqyd" ? "sq yard" : "sqft";
}

export function formatArea(area: number, unit: AreaUnit | null = "sqft"): string {
  return `${area.toLocaleString("en-IN")} ${areaUnitLabel(unit)}`;
}

/**
 * Display-only square-yard equivalent for LAND listings (plots, commercial
 * land) that were saved in sqft before area units existed: 9 sqft = 1 sq yd.
 * The stored value is never changed and is always shown as well; this only
 * adds e.g. "≈ 200 sq yards" next to "1,800 sqft". Returns null otherwise.
 */
export function landSqydEquivalent(
  area: number,
  unit: AreaUnit | null | undefined,
  propertyType: string
): string | null {
  if (unit === "sqyd" || !SQYD_PROPERTY_TYPES.includes(propertyType) || !(area > 0)) {
    return null;
  }
  const yards = Math.round((area / 9) * 10) / 10;
  return `≈ ${yards.toLocaleString("en-IN")} sq yards`;
}

export function titleCase(str: string): string {
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function propertyTypeLabel(type: string): string {
  const map: Record<string, string> = {
    apartment: "Apartment",
    villa: "Villa",
    plot: "Plot",
    independent_house: "Independent House",
    commercial: "Commercial",
    penthouse: "Penthouse",
    commercial_land: "Commercial Land",
  };
  return map[type] ?? titleCase(type);
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    ready_to_move: "Ready to Move",
    under_construction: "Under Construction",
    new_launch: "New Launch",
    resale: "Resale",
  };
  return map[status] ?? titleCase(status);
}

export function furnishingLabel(f: string | null | undefined): string {
  if (!f) return "—";
  const map: Record<string, string> = {
    unfurnished: "Unfurnished",
    semi_furnished: "Semi-Furnished",
    fully_furnished: "Fully Furnished",
  };
  return map[f] ?? titleCase(f);
}

/**
 * All Visakhapatnam localities (A–Z). Kept under its original name for the
 * existing imports — the list itself lives in `./localities`.
 */
export const VIZAG_LOCATIONS = VIZAG_LOCALITIES;

/**
 * Canonical origin for this deployment.
 *
 * Driven by NEXT_PUBLIC_SITE_URL so previews/staging never emit production
 * canonicals (which would create duplicate-content signals). Falls back to the
 * production domain. Trailing slashes are stripped; an invalid value is
 * ignored rather than crashing the build.
 *
 * Note: NEXT_PUBLIC_* is inlined at build time, so this is only suitable for
 * values that do not need to change per request.
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      // ignore malformed value and use the production domain
    }
  }
  return "https://vizag.properties";
}

export const SITE_CONFIG = {
  name: "Vizag Properties",
  shortName: "VizagProps",
  domain: "vizag.properties",
  url: resolveSiteUrl(),
  description:
    "Discover verified apartments, villas, plots and commercial properties in Visakhapatnam (Vizag). Free property consultation with trusted local builders.",
  phone: "+91 7702434892",
  phoneRaw: "+917702434892",
  whatsapp: "https://wa.me/917702434892",
  email: "info@vizag.properties",
  address: "Visakhapatnam, Andhra Pradesh, India",
  social: {
    facebook: "https://facebook.com/vizagproperties",
    instagram: "https://instagram.com/vizagproperties",
    youtube: "https://youtube.com/@vizagproperties",
    linkedin: "https://linkedin.com/company/vizagproperties",
  },
} as const;
