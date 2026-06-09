import { describe, expect, it } from "vitest";

import { DEFAULT_H1_SAMPLE, parseNumberMessage } from "@/features/parser";

describe("parseNumberMessage", () => {
  describe("full H1 sample", () => {
    const result = parseNumberMessage(DEFAULT_H1_SAMPLE);

    it("returns the expected summary for the default H1 sample", () => {
      expect(result.code).toBe("H1");
      expect(result.summary).toEqual({
        code: "H1",
        sourceRows: 12,
        extractedGroups: 13,
        atomicItems: 93,
        totalQuantity: 395,
        warnings: 0,
      });
    });

    it("produces a trace entry per source row", () => {
      expect(result.trace).toHaveLength(12);
      for (let i = 0; i < result.trace.length; i++) {
        expect(result.trace[i].rowIndex).toBe(i);
        expect(typeof result.trace[i].rawRow).toBe("string");
      }
    });

    it("produces no errors and no warnings for the canonical sample", () => {
      expect(result.errors).toEqual([]);
      expect(result.summary.warnings).toBe(0);
    });

    it("preserves the exact-string value in aggregatedRows", () => {
      const valueOf = (v: string) => result.aggregatedRows.find((r) => r.value === v);
      expect(valueOf("07")).toBeDefined();
      expect(valueOf("00")).toBeDefined();
      expect(valueOf("03")).toBeDefined();
    });
  });

  describe("basic duplicate aggregation", () => {
    it("aggregates 30x3 and 30x4 into quantity 7 with breakdown [3, 4]", () => {
      const result = parseNumberMessage("H1=30x3\n30x4");
      const group = result.aggregatedRows.find((r) => r.value === "30");
      expect(group).toBeDefined();
      expect(group?.quantity).toBe(7);
      expect(group?.breakdown).toEqual([3, 4]);
    });
  });

  describe("multiple groups in one row", () => {
    it("extracts two groups from a single row", () => {
      const result = parseNumberMessage("H1=30x3 40x2");
      expect(result.summary.extractedGroups).toBe(2);
      expect(result.summary.sourceRows).toBe(1);
      const values = result.aggregatedRows.map((r) => r.value).sort();
      expect(values).toEqual(["30", "40"]);
    });
  });

  describe("* quantity separator", () => {
    it("treats * the same as x", () => {
      const result = parseNumberMessage("H1=30*3\n30*4");
      const group = result.aggregatedRows.find((r) => r.value === "30");
      expect(group?.quantity).toBe(7);
      expect(group?.breakdown).toEqual([3, 4]);
    });
  });

  describe("leading-zero preservation", () => {
    it("keeps 07, 00, and 03 as distinct exact-string values", () => {
      const result = parseNumberMessage("H1=07x3\n00x5\n03x2");
      const values = result.aggregatedRows.map((r) => r.value).sort();
      expect(values).toEqual(["00", "03", "07"]);
      expect(result.aggregatedRows.find((r) => r.value === "07")?.quantity).toBe(3);
      expect(result.aggregatedRows.find((r) => r.value === "00")?.quantity).toBe(5);
      expect(result.aggregatedRows.find((r) => r.value === "03")?.quantity).toBe(2);
    });
  });

  describe("normalizing repeated separators", () => {
    it("collapses runs of dots and commas in the item token", () => {
      const result = parseNumberMessage("H1=1..2x3");
      const group = result.aggregatedRows.find((r) => r.value === "1.2");
      expect(group).toBeDefined();
      expect(group?.quantity).toBe(3);
    });

    it("collapses runs of commas", () => {
      const result = parseNumberMessage("H1=1,,2x3");
      const group = result.aggregatedRows.find((r) => r.value === "1,2");
      expect(group).toBeDefined();
      expect(group?.quantity).toBe(3);
    });
  });

  describe("missing =", () => {
    it("returns a missing-equals error and an empty summary", () => {
      const result = parseNumberMessage("30x3");
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("missing-equals");
      expect(result.summary.sourceRows).toBe(0);
      expect(result.aggregatedRows).toEqual([]);
    });
  });

  describe("alphabetic item rejection", () => {
    it("rejects a row whose item is not numeric and emits an alphabetic-item error", () => {
      const result = parseNumberMessage("H1=abc x 3");
      const alphabetic = result.errors.find((e) => e.code === "alphabetic-item");
      expect(alphabetic).toBeDefined();
      const offending = result.trace.find((t) => t.error === "alphabetic-item");
      expect(offending).toBeDefined();
      expect(result.aggregatedRows).toEqual([]);
    });
  });

  describe("trailing punctuation on quantity", () => {
    it("tolerates a trailing period on the quantity", () => {
      const result = parseNumberMessage("H1=30x3.");
      const group = result.aggregatedRows.find((r) => r.value === "30");
      expect(group?.quantity).toBe(3);
    });

    it("tolerates a trailing comma on the quantity", () => {
      const result = parseNumberMessage("H1=30x3,");
      const group = result.aggregatedRows.find((r) => r.value === "30");
      expect(group?.quantity).toBe(3);
    });
  });

  describe("exact-string grouping keeps 07 and 7 separate", () => {
    it("treats 07 and 7 as distinct values", () => {
      const result = parseNumberMessage("H1=07x3\n7x4");
      const seven = result.aggregatedRows.find((r) => r.value === "7");
      const zeroSeven = result.aggregatedRows.find((r) => r.value === "07");
      expect(seven).toBeDefined();
      expect(zeroSeven).toBeDefined();
      expect(seven?.quantity).toBe(4);
      expect(zeroSeven?.quantity).toBe(3);
    });
  });

  describe("natural sort order", () => {
    it("returns aggregatedRows sorted naturally (1, 2, 07, 10)", () => {
      const result = parseNumberMessage("H1=10x1\n07x1\n2x1\n1x1");
      expect(result.aggregatedRows.map((r) => r.value)).toEqual(["1", "2", "07", "10"]);
    });
  });

  describe("splits on the first = only", () => {
    it("ignores additional = signs in the payload", () => {
      const result = parseNumberMessage("H1=30x3 = 7");
      expect(result.code).toBe("H1");
      // The second '=' is part of the payload, which contains "30x3 = 7".
      // The token "=" is alone and won't form a group; "7" alone won't either.
      // We expect 30 to be the only valid group extracted.
      const values = result.aggregatedRows.map((r) => r.value);
      expect(values).toEqual(["30"]);
    });
  });

  describe("purity", () => {
    it("returns the same result on repeated calls with the same input", () => {
      const a = parseNumberMessage("H1=30x3");
      const b = parseNumberMessage("H1=30x3");
      expect(a).toEqual(b);
    });
  });
});
