import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/auth/next-path";

describe("safeNextPath", () => {
  it.each([
    ["/admin", "/admin"],
    ["/admin/barang/123", "/admin/barang/123"],
    ["/admin?tab=terjual", "/admin?tab=terjual"],
  ])("keeps admin path %s", (input, expected) => {
    expect(safeNextPath(input)).toBe(expected);
  });

  it.each([
    [undefined],
    [""],
    ["https://situs-palsu.com"],
    ["//situs-palsu.com"],
    ["/barang"],
    ["/administrator"],
    ["/admin/login"],
    ["/admin/login?next=/admin"],
  ])("falls back to /admin for %s", (input) => {
    expect(safeNextPath(input)).toBe("/admin");
  });
});
