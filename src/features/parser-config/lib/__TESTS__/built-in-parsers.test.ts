import { describe, expect, it } from "vitest";

import { DEFAULT_H1_SAMPLE } from "@/features/parser/constants";
import { parseNumberMessage } from "@/features/parser/lib/parse-number-message";

import { BUILT_IN_PARSERS } from "../built-in-parsers";
import {
  executeBuiltInParser,
  getBuiltInParser,
  isBuiltIn,
  listBuiltInParserIds,
} from "../built-in-parser.helpers";

describe("built-in parsers — G6", () => {
  describe("BUILT_IN_PARSERS registry", () => {
    it("ships an h1 entry that delegates to parseNumberMessage", () => {
      expect(BUILT_IN_PARSERS.h1).toBeDefined();
      expect(BUILT_IN_PARSERS.h1.id).toBe("h1");
      expect(BUILT_IN_PARSERS.h1.execute).toBe(parseNumberMessage);
    });

    it("uses the canonical H1 default sample as the defaultSample", () => {
      expect(BUILT_IN_PARSERS.h1.defaultSample).toBe(DEFAULT_H1_SAMPLE);
    });

    it("carries a default OutputConfiguration with a value / breakdown / quantity column shape", () => {
      const cfg = BUILT_IN_PARSERS.h1.defaultOutputConfiguration;
      expect(cfg.table.columns.map((c) => c.id)).toEqual(["value", "breakdown", "quantity"]);
      expect(cfg.table.defaultSort?.[0]).toEqual({
        columnId: "value",
        direction: "asc",
      });
      expect(cfg.summaryCards).toBeDefined();
      expect(cfg.summaryCards?.length).toBeGreaterThan(0);
    });
  });

  describe("isBuiltIn", () => {
    it("returns true for the h1 id", () => {
      expect(isBuiltIn("h1")).toBe(true);
    });

    it("returns false for unknown ids and user-preset-looking ids", () => {
      expect(isBuiltIn("user-preset-123")).toBe(false);
      expect(isBuiltIn("")).toBe(false);
      expect(isBuiltIn("H1")).toBe(false);
    });
  });

  describe("getBuiltInParser", () => {
    it("returns the registry entry for a known id", () => {
      const entry = getBuiltInParser("h1");
      expect(entry).toBe(BUILT_IN_PARSERS.h1);
    });

    it("throws when the id is not a registered built-in", () => {
      expect(() => getBuiltInParser("nope")).toThrow(/Unknown built-in parser/);
    });
  });

  describe("executeBuiltInParser", () => {
    it("returns the canonical H1 default summary on the H1 default sample", () => {
      const result = executeBuiltInParser("h1", DEFAULT_H1_SAMPLE);
      expect(result.summary.code).toBe("H1");
      expect(result.summary.sourceRows).toBe(12);
      expect(result.summary.extractedGroups).toBe(13);
      expect(result.summary.atomicItems).toBe(93);
      expect(result.summary.totalQuantity).toBe(395);
    });

    it("returns the missing-equals error on input without '='", () => {
      const result = executeBuiltInParser("h1", "no-equals");
      expect(result.errors).toEqual(
        expect.arrayContaining([expect.objectContaining({ code: "missing-equals" })]),
      );
    });

    it("throws when called with an unknown id", () => {
      expect(() => executeBuiltInParser("nope", "H1=x")).toThrow(/Unknown built-in parser/);
    });
  });

  describe("listBuiltInParserIds", () => {
    it("includes h1", () => {
      expect(listBuiltInParserIds()).toContain("h1");
    });
  });
});
