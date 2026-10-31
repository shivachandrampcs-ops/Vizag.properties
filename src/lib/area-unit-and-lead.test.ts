import { describe, expect, it } from "vitest";
import {
  areaUnitForType,
  areaUnitLabel,
  areaUnitSingular,
  formatArea,
} from "./utils";
import { leadSchema } from "./validations";

describe("area unit", () => {
  it("uses sq yards for plots and sqft for every other type", () => {
    expect(areaUnitForType("plot")).toBe("sqyd");
    for (const type of ["apartment", "villa", "independent_house", "commercial", "penthouse"]) {
      expect(areaUnitForType(type)).toBe("sqft");
    }
  });

  it("keeps the existing sqft text unchanged", () => {
    expect(formatArea(1720)).toBe("1,720 sqft");
    expect(formatArea(1720, "sqft")).toBe("1,720 sqft");
    expect(areaUnitLabel("sqft")).toBe("sqft");
    expect(areaUnitSingular("sqft")).toBe("sqft");
  });

  it("formats sq yard listings", () => {
    expect(formatArea(200, "sqyd")).toBe("200 sq yards");
    expect(formatArea(1200, "sqyd")).toBe("1,200 sq yards");
    expect(areaUnitSingular("sqyd")).toBe("sq yard");
  });
});

describe("lead form validation", () => {
  const base = { name: "Ravi Kumar", phone: "9876543210" };

  it("accepts a lead without an email", () => {
    expect(leadSchema.safeParse({ ...base }).success).toBe(true);
    expect(leadSchema.safeParse({ ...base, email: "" }).success).toBe(true);
  });

  it("still validates an email when one is given", () => {
    expect(leadSchema.safeParse({ ...base, email: "ravi@example.com" }).success).toBe(true);
    expect(leadSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
  });

  it("still requires a valid phone number", () => {
    expect(leadSchema.safeParse({ name: "Ravi Kumar", email: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, phone: "123" }).success).toBe(false);
  });
});
