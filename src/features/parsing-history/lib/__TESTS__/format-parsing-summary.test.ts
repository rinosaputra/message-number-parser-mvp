import { describe, expect, it } from "vitest";

import { formatParsingSummary } from "@/features/parsing-history/lib/format-parsing-summary";

describe("formatParsingSummary", () => {
  it("returns a formatted summary string with all fields populated", () => {
    const summary = {
      code: "H1",
      sourceRows: 12,
      extractedGroups: 13,
      atomicItems: 93,
      totalQuantity: 395,
      warnings: 0,
    };

    const result = formatParsingSummary(summary);
    expect(result).toBe("Code H1 · 12 rows · 13 groups · 93 items · 395 total");
  });

  it("returns a formatted string with warnings field", () => {
    const summary = {
      code: "A3",
      sourceRows: 5,
      extractedGroups: 3,
      atomicItems: 10,
      totalQuantity: 20,
      warnings: 2,
    };

    const result = formatParsingSummary(summary);
    expect(result).toBe("Code A3 · 5 rows · 3 groups · 10 items · 20 total");
  });

  it("returns a formatted string with zero source rows", () => {
    const summary = {
      code: "X0",
      sourceRows: 0,
      extractedGroups: 0,
      atomicItems: 0,
      totalQuantity: 0,
      warnings: 0,
    };

    const result = formatParsingSummary(summary);
    expect(result).toBe("Code X0 · 0 rows · 0 groups · 0 items · 0 total");
  });

  it("uses singular forms for single counts", () => {
    const summary = {
      code: "B1",
      sourceRows: 1,
      extractedGroups: 1,
      atomicItems: 1,
      totalQuantity: 1,
      warnings: 0,
    };

    const result = formatParsingSummary(summary);
    expect(result).toBe("Code B1 · 1 row · 1 group · 1 item · 1 total");
  });
});
