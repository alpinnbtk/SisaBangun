import { describe, expect, it } from "vitest";
import { itemInputSchema } from "@/lib/item-schema";

const valid = {
  title: "  Pipa PVC 3 inch  ",
  description: "",
  category_id: "3",
  condition: "good",
  quantity: "25",
  unit: "lonjor",
  price_per_unit: "45.000",
  location_area: "Malang",
};

function parse(overrides: Record<string, string> = {}) {
  return itemInputSchema.safeParse({ ...valid, ...overrides });
}

describe("itemInputSchema", () => {
  it("parses a valid form submission", () => {
    const r = parse();
    expect(r.success).toBe(true);
    expect(r.data).toEqual({
      title: "Pipa PVC 3 inch",
      description: null,
      category_id: 3,
      condition: "good",
      quantity: 25,
      unit: "lonjor",
      price_per_unit: 45000,
      location_area: "Malang",
    });
  });

  it("treats an empty price as Nego (null)", () => {
    expect(parse({ price_per_unit: "" }).data?.price_per_unit).toBeNull();
  });

  it("accepts a decimal comma for quantity", () => {
    expect(parse({ quantity: "12,5", unit: "m2" }).data?.quantity).toBe(12.5);
  });

  it.each([
    ["empty quantity", { quantity: "" }, "quantity"],
    ["zero quantity", { quantity: "0" }, "quantity"],
    ["text quantity", { quantity: "banyak" }, "quantity"],
    ["short title", { title: "ab" }, "title"],
    ["unknown unit", { unit: "kg" }, "unit"],
    ["unknown condition", { condition: "baru" }, "condition"],
    ["no category", { category_id: "" }, "category_id"],
    ["negative price", { price_per_unit: "-5000" }, "price_per_unit"],
    ["decimal price", { price_per_unit: "1500,5" }, "price_per_unit"],
  ])("rejects %s", (_name, overrides, field) => {
    const r = parse(overrides);
    expect(r.success).toBe(false);
    expect(r.error?.issues.some((i) => i.path[0] === field)).toBe(true);
  });

  it("drops fields that are not in the schema (e.g. a tampered 'code')", () => {
    const r = itemInputSchema.safeParse({ ...valid, code: "SB-9999", status: "sold" });
    expect(r.data).not.toHaveProperty("code");
    expect(r.data).not.toHaveProperty("status");
  });
});
