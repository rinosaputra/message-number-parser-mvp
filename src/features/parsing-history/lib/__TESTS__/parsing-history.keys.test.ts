import { describe, expect, it } from "vitest";

import { parsingKeys } from "@/features/parsing-history/lib/parsing-history.keys";

describe("parsingKeys", () => {
  describe("parsingKeys.all", () => {
    it("is a readonly tuple of length 1", () => {
      expect(parsingKeys.all).toHaveLength(1);
      expect(parsingKeys.all).toEqual(["parsingRecords"]);
    });
  });

  describe("parsingKeys.lists", () => {
    it('contains ["parsingRecords", "list"]', () => {
      expect(parsingKeys.lists).toEqual(["parsingRecords", "list"]);
    });
  });

  describe("parsingKeys.details", () => {
    it('contains ["parsingRecords", "detail"]', () => {
      expect(parsingKeys.details).toEqual(["parsingRecords", "detail"]);
    });
  });

  describe("parsingKeys.list", () => {
    it("includes the UID as the last element", () => {
      const key = parsingKeys.list("uid-123");
      expect(key[2]).toBe("uid-123");
    });

    it("throws on empty string", () => {
      expect(() => parsingKeys.list("")).toThrow("non-empty uid");
    });

    it("throws on null", () => {
      expect(() => parsingKeys.list(null as unknown as string)).toThrow("non-empty uid");
    });

    it("throws on undefined", () => {
      expect(() => parsingKeys.list(undefined as unknown as string)).toThrow("non-empty uid");
    });

    it("two distinct UIDs produce two distinct keys", () => {
      const a = parsingKeys.list("uid-a");
      const b = parsingKeys.list("uid-b");
      expect(a).not.toEqual(b);
    });
  });

  describe("parsingKeys.detail", () => {
    it("includes both UID and ID in order", () => {
      const key = parsingKeys.detail("uid", "doc-id");
      expect(key[2]).toBe("uid");
      expect(key[3]).toBe("doc-id");
    });
  });
});
