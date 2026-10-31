/**
 * Single source of truth for Visakhapatnam localities.
 *
 * Used by the property forms, the search filters, the homepage
 * "Explore Vizag" section, the footer and the /localities page so a locality
 * is always spelled the same way everywhere.
 *
 * SEO NOTE: the first 26 names are the original `VIZAG_LOCATIONS` entries and
 * already appear in indexed URLs (`/properties?location=...`), links and
 * listings. Never rename or respell them — add alternative spellings to
 * `LOCALITY_ALIASES` instead.
 */

const LOCALITY_NAMES = [
  // ── Original list (do not rename — see SEO note) ─────────────
  "Madhurawada",
  "Gajuwaka",
  "MVP Colony",
  "Dwaraka Nagar",
  "Beach Road",
  "Rushikonda",
  "Yendada",
  "Pendurthi",
  "Anakapalle",
  "Sabbavaram",
  "Kommadi",
  "Mangalapalem",
  "Bheemunipatnam",
  "Kancharapalem",
  "Marripalem",
  "Gopalapatnam",
  "NAD Junction",
  "Akkayyapalem",
  "Siripuram",
  "Waltair",
  "Hanumanthawaka",
  "Lankelapalem",
  "Vepagunta",
  "Arilova",
  "Kapuluppada",
  "Thagarapuvalasa",
  // ── Added localities ─────────────────────────────────────────
  "Adavivaram",
  "Aganampudi",
  "Akkireddypalem",
  "Allipuram",
  "Anandapuram",
  "Asilmetta",
  "Atchutapuram",
  "Autonagar",
  "Bakkannapalem",
  "Balayya Sastri Layout",
  "BHPV",
  "Boyapalem",
  "Butchirajupalem",
  "Car Shed Junction",
  "Chengal Rao Peta",
  "Chinagadili",
  "Chinamushidiwada",
  "Chinna Waltair",
  "Daba Gardens",
  "Daspalla Hills",
  "Desapatrunipalem",
  "Dondaparthy",
  "Duvvada",
  "Gambheeram",
  "Gnanapuram",
  "HB Colony",
  "Isukathota",
  "Jagadamba Junction",
  "Kailasapuram",
  "Kirlampudi Layout",
  "Kurmannapalem",
  "Lawsons Bay Colony",
  "Maddilapalem",
  "Madhavadhara",
  "Maharanipeta",
  "Malkapuram",
  "Marikavalasa",
  "Midhilapuri Colony",
  "Mindi",
  "Mulagada",
  "Murali Nagar",
  "Naidu Thota",
  "Narava",
  "Nathayyapalem",
  "Old Gajuwaka",
  "One Town",
  "Padmanabham",
  "Pandurangapuram",
  "Paradesipalem",
  "Parawada",
  "Pedagantyada",
  "Pedda Waltair",
  "Pithapuram Colony",
  "PM Palem",
  "Prahladapuram",
  "Ram Nagar",
  "Resapuvanipalem",
  "Sagar Nagar",
  "Scindia",
  "Seethammadhara",
  "Seethammapeta",
  "Sheela Nagar",
  "Simhachalam",
  "Sivajipalem",
  "Sontyam",
  "Sriharipuram",
  "Sujatha Nagar",
  "Suryabagh",
  "Thatichetlapalem",
  "Thimmapuram",
  "Ukkunagaram",
  "Vadlapudi",
  "Venkojipalem",
  "Visalakshi Nagar",
] as const;

export type Locality = (typeof LOCALITY_NAMES)[number];

/** Every locality, A–Z — use this for dropdowns and the /localities page. */
export const VIZAG_LOCALITIES: readonly Locality[] = [...LOCALITY_NAMES].sort(
  (a, b) => a.localeCompare(b, "en")
);

/**
 * The 18 localities shown on the homepage, in their original order.
 * Pinned explicitly so a longer list can never change the existing homepage
 * links (SEO).
 */
export const HOMEPAGE_LOCALITIES: readonly Locality[] = LOCALITY_NAMES.slice(0, 18);

/** The 12 footer links, in their original order (SEO — keep unchanged). */
export const FOOTER_LOCALITIES: readonly Locality[] = LOCALITY_NAMES.slice(0, 12);

/**
 * Alternative spellings / short forms → canonical name.
 * Spacing, case and punctuation differences are already handled by
 * `localityKey`, so only genuinely different spellings belong here.
 */
export const LOCALITY_ALIASES: Readonly<Record<string, Locality>> = {
  Bheemili: "Bheemunipatnam",
  Bhimili: "Bheemunipatnam",
  Bhimunipatnam: "Bheemunipatnam",
  Tagarapuvalasa: "Thagarapuvalasa",
  Endada: "Yendada",
  "Pothinamallayya Palem": "PM Palem",
  MVP: "MVP Colony",
  NAD: "NAD Junction",
  "RK Beach": "Beach Road",
  "Ramakrishna Beach": "Beach Road",
  Anakapalli: "Anakapalle",
  Akkayapalem: "Akkayyapalem",
  Seethamadhara: "Seethammadhara",
  Sitammadhara: "Seethammadhara",
  "Lawsons Bay": "Lawsons Bay Colony",
  Kirlampudi: "Kirlampudi Layout",
  "Peda Waltair": "Pedda Waltair",
  "China Waltair": "Chinna Waltair",
  "Steel Plant": "Ukkunagaram",
  "Vizag Steel Plant": "Ukkunagaram",
  "Old Town": "One Town",
  Jnanapuram: "Gnanapuram",
  Achutapuram: "Atchutapuram",
  Atchyutapuram: "Atchutapuram",
  Peddagantyada: "Pedagantyada",
  "Shivaji Palem": "Sivajipalem",
  Hanumanthavaka: "Hanumanthawaka",
  Kancharpalem: "Kancharapalem",
  Madhurwada: "Madhurawada",
  "Midhilapuri VUDA Colony": "Midhilapuri Colony",
  "Car Shed": "Car Shed Junction",
  "Chinna Mushidiwada": "Chinamushidiwada",
  "Daba Garden": "Daba Gardens",
  // Official spellings (India Post / AP registration guidance values)
  Pendurthy: "Pendurthi",
  Dondaparthi: "Dondaparthy",
  Shivajippalem: "Sivajipalem",
  Resappuvanipalem: "Resapuvanipalem",
  // Spellings found in public sources during the locality audit
  Gambhiram: "Gambheeram",
  "Chinna Gadhili": "Chinagadili",
  "Jagadamba Centre": "Jagadamba Junction",
  "Car Shade Junction": "Car Shed Junction",
  "Dasapalla Hills": "Daspalla Hills",
  Paravada: "Parawada",
  Hanumanthuwaka: "Hanumanthawaka",
  "Vishalakshi Nagar": "Visalakshi Nagar",
};

/**
 * Localities that could not be confirmed from a public source during the
 * locality audit (India Post data, AP guidance values, Wikipedia, property
 * portals). They are kept because they are useful for property searches,
 * but must NOT be presented as officially verified locations.
 */
export const NEEDS_VERIFICATION: ReadonlySet<Locality> = new Set<Locality>([
  "Mangalapalem",
  "Sabbavaram",
  "Butchirajupalem",
  "Venkojipalem",
  "Old Gajuwaka",
  "Scindia",
]);

/**
 * Comparison key: lower-case ASCII letters and digits only, so
 * "M.V.P. Colony", "mvp  colony" and "MVPColony" all compare equal.
 * Mirrors `LOCALITY_KEY_SQL` in queries.ts.
 */
export function localityKey(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const BY_KEY = new Map<string, Locality>();
for (const name of LOCALITY_NAMES) BY_KEY.set(localityKey(name), name);
for (const [alias, name] of Object.entries(LOCALITY_ALIASES)) {
  BY_KEY.set(localityKey(alias), name);
}

/** Canonical locality for a name or alias, or `null` if it is not in the list. */
export function findLocality(value: string | null | undefined): Locality | null {
  if (!value) return null;
  return BY_KEY.get(localityKey(value)) ?? null;
}

/** Comparison keys that should match a locality (its own name + aliases). */
export function localityMatchKeys(locality: Locality): string[] {
  const keys = [localityKey(locality)];
  for (const [alias, name] of Object.entries(LOCALITY_ALIASES)) {
    if (name === locality) keys.push(localityKey(alias));
  }
  return keys;
}

/**
 * Dropdown options: every locality, plus `current` when it is a saved value
 * that is not in the list, so editing an older record never silently drops it.
 */
export function localityOptions(current?: string | null): string[] {
  const value = current?.trim();
  if (!value || (VIZAG_LOCALITIES as readonly string[]).includes(value)) {
    return [...VIZAG_LOCALITIES];
  }
  return [value, ...VIZAG_LOCALITIES];
}

/** Localities whose name or alias contains the query (A–Z). Empty query → all. */
export function searchLocalities(query: string): Locality[] {
  const q = localityKey(query);
  if (!q) return [...VIZAG_LOCALITIES];
  return VIZAG_LOCALITIES.filter((name) =>
    localityMatchKeys(name).some((key) => key.includes(q))
  );
}
