import { describe, it, expect, vi } from "vitest";

import {
  deserialize,
  selectRawInput,
  selectResult,
  selectStatus,
  selectDraft,
} from "../parser-draft.store";
import type { ParserResult } from "@/features/parser/types";

// ── serialize/deserialize ───────────────────────────────────────────────

describe("deserialize", () => {
  it("returns parsed object for valid input", () => {
    const raw = JSON.stringify({ rawInput: "test", result: { code: "H1" } });
    const result = deserialize(raw);
    expect(result).toEqual({ rawInput: "test", result: { code: "H1" } });
  });

  it("throws on invalid JSON", () => {
    expect(() => deserialize("not json")).toThrow(SyntaxError);
  });

  it("returns empty draft when value is missing", () => {
    const result = deserialize("{}");
    expect(result).toEqual({ rawInput: "", result: null });
  });

  it("returns empty draft when rawInput is not a string", () => {
    const result = deserialize('{"rawInput": 42, "result": null}');
    expect(result).toEqual({ rawInput: "", result: null });
  });
});

// ── selectors ────────────────────────────────────────────────────────────

describe("selectors", () => {
  const state = {
    uid: "user-1",
    status: "ready" as const,
    draft: { rawInput: "hello", result: null as ParserResult | null },
    hydrate: vi.fn(),
    setRawInput: vi.fn(),
    setResult: vi.fn(),
    clearDraft: vi.fn(),
    reset: vi.fn(),
  };

  it("selectRawInput returns draft.rawInput", () => {
    expect(selectRawInput(state)).toBe("hello");
  });

  it("selectResult returns draft.result", () => {
    expect(selectResult(state)).toBeNull();
  });

  it("selectStatus returns the status", () => {
    expect(selectStatus(state)).toBe("ready");
  });

  it("selectDraft returns the full draft", () => {
    expect(selectDraft(state)).toEqual({ rawInput: "hello", result: null });
  });
});
