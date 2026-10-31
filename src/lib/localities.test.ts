import { describe, expect, it } from "vitest";
import {
  FOOTER_LOCALITIES,
  HOMEPAGE_LOCALITIES,
  LOCALITY_ALIASES,
  NEEDS_VERIFICATION,
  VIZAG_LOCALITIES,
  findLocality,
  localityKey,
  localityMatchKeys,
  localityOptions,
  searchLocalities,
} from "./localities";

/** The list that shipped before localities.ts existed — already indexed (SEO). */
const ORIGINAL_LOCATIONS = [
  "Madhurawada", "Gajuwaka", "MVP Colony", "Dwaraka Nagar", "Beach Road",
  "Rushikonda", "Yendada", "Pendurthi", "Anakapalle", "Sabbavaram", "Kommadi",
  "Mangalapalem", "Bheemunipatnam", "Kancharapalem", "Marripalem",
  "Gopalapatnam", "NAD Junction", "Akkayyapalem", "Siripuram", "Waltair",
  "Hanumanthawaka", "Lankelapalem", "Vepagunta", "Arilova", "Kapuluppada",
  "Thagarapuvalasa",
];

describe("locality list", () => {
  it("has about 100 entries", () => {
    expect(VIZAG_LOCALITIES.length).toBeGreaterThanOrEqual(95);
    expect(VIZAG_LOCALITIES.length).toBeLessThanOrEqual(110);
  });

  it("keeps every original spelling unchanged", () => {
    for (const name of ORIGINAL_LOCATIONS) {
      expect(VIZAG_LOCALITIES).toContain(name);
    }
  });

  it("has no duplicates or spelling-variant collisions", () => {
    const keys = VIZAG_LOCALITIES.map(localityKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("is sorted A–Z", () => {
    const sorted = [...VIZAG_LOCALITIES].sort((a, b) => a.localeCompare(b, "en"));
    expect(VIZAG_LOCALITIES).toEqual(sorted);
  });

  it("has no stray whitespace", () => {
    for (const name of VIZAG_LOCALITIES) {
      expect(name).toBe(name.trim().replace(/\s+/g, " "));
    }
  });
});

describe("pinned SEO link lists", () => {
  it("homepage shows the original first 18 localities in order", () => {
    expect(HOMEPAGE_LOCALITIES).toEqual(ORIGINAL_LOCATIONS.slice(0, 18));
  });

  it("footer shows the original first 12 localities in order", () => {
    expect(FOOTER_LOCALITIES).toEqual(ORIGINAL_LOCATIONS.slice(0, 12));
  });
});

describe("aliases", () => {
  it("point at real localities and never shadow a canonical name", () => {
    const canonicalKeys = new Set(VIZAG_LOCALITIES.map(localityKey));
    const aliasKeys = new Set<string>();
    for (const [alias, target] of Object.entries(LOCALITY_ALIASES)) {
      expect(VIZAG_LOCALITIES).toContain(target);
      const key = localityKey(alias);
      expect(canonicalKeys.has(key), `${alias} duplicates a canonical name`).toBe(false);
      expect(aliasKeys.has(key), `${alias} is listed twice`).toBe(false);
      aliasKeys.add(key);
    }
  });
});

describe("NEEDS_VERIFICATION", () => {
  it("lists exactly the six unconfirmed localities, all still in the dataset", () => {
    expect([...NEEDS_VERIFICATION].sort()).toEqual(
      ["Butchirajupalem", "Mangalapalem", "Old Gajuwaka", "Sabbavaram", "Scindia", "Venkojipalem"]
    );
    for (const name of NEEDS_VERIFICATION) {
      expect(VIZAG_LOCALITIES).toContain(name);
    }
  });

  it("keeps the junctions used for property searches", () => {
    expect(VIZAG_LOCALITIES).toContain("Car Shed Junction");
    expect(VIZAG_LOCALITIES).toContain("Jagadamba Junction");
  });
});

describe("findLocality", () => {
  it.each([
    ["Madhurawada", "Madhurawada"],
    ["  mvp colony ", "MVP Colony"],
    ["M.V.P. Colony", "MVP Colony"],
    ["dwarakanagar", "Dwaraka Nagar"],
    ["Bheemili", "Bheemunipatnam"],
    ["tagarapuvalasa", "Thagarapuvalasa"],
    ["Endada", "Yendada"],
    ["RK Beach", "Beach Road"],
    ["Pothinamallayya Palem", "PM Palem"],
    ["Pendurthy", "Pendurthi"],
    ["Dondaparthi", "Dondaparthy"],
    ["Shivajippalem", "Sivajipalem"],
    ["Resappuvanipalem", "Resapuvanipalem"],
    ["Pedawaltair", "Pedda Waltair"],
    ["Chinawaltair", "Chinna Waltair"],
    ["Gambhiram", "Gambheeram"],
    ["Chinna Gadhili", "Chinagadili"],
    ["Jagadamba Centre", "Jagadamba Junction"],
    ["Car Shade Junction", "Car Shed Junction"],
    ["Dasapalla Hills", "Daspalla Hills"],
    ["Paravada", "Parawada"],
    ["Hanumanthuwaka", "Hanumanthawaka"],
    ["Vishalakshi Nagar", "Visalakshi Nagar"],
  ])("%s → %s", (input, expected) => {
    expect(findLocality(input)).toBe(expected);
  });

  it("returns null for unknown or empty input", () => {
    expect(findLocality("Hyderabad")).toBeNull();
    expect(findLocality("")).toBeNull();
    expect(findLocality(null)).toBeNull();
    expect(findLocality(undefined)).toBeNull();
  });
});

describe("localityMatchKeys", () => {
  it("includes the canonical name and its aliases", () => {
    expect(localityMatchKeys("Bheemunipatnam")).toEqual(
      expect.arrayContaining(["bheemunipatnam", "bheemili", "bhimili"])
    );
  });

  it("matches the SQL key expression used for filtering", () => {
    // queries.ts uses lower(regexp_replace(location, '[^a-zA-Z0-9]', '', 'g'))
    const sqlKey = (v: string) => v.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    for (const name of VIZAG_LOCALITIES) {
      expect(localityMatchKeys(name)[0]).toBe(sqlKey(name));
    }
  });
});

describe("localityOptions", () => {
  it("returns the full list for known or empty values", () => {
    expect(localityOptions()).toEqual([...VIZAG_LOCALITIES]);
    expect(localityOptions("Gajuwaka")).toEqual([...VIZAG_LOCALITIES]);
  });

  it("keeps a saved value that is not in the list", () => {
    const options = localityOptions("Some Old Area");
    expect(options[0]).toBe("Some Old Area");
    expect(options).toHaveLength(VIZAG_LOCALITIES.length + 1);
  });
});

describe("searchLocalities", () => {
  it("returns everything for an empty query", () => {
    expect(searchLocalities("")).toHaveLength(VIZAG_LOCALITIES.length);
  });

  it("finds by partial name and by alias", () => {
    expect(searchLocalities("madhu")).toContain("Madhurawada");
    expect(searchLocalities("bheemili")).toEqual(["Bheemunipatnam"]);
    expect(searchLocalities("waltair")).toEqual(
      expect.arrayContaining(["Waltair", "Pedda Waltair", "Chinna Waltair"])
    );
  });

  it("returns nothing for an unknown place", () => {
    expect(searchLocalities("hyderabad")).toEqual([]);
  });
});
