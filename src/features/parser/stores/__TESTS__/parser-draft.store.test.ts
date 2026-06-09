import { describe, it, expect } from "vitest";

import {
  deserialize,
  selectRawInput,
  selectResult,
  selectStatus,
  selectDraft,
  selectDraftIsReady,
  selectDraftHasContent,
  selectDraftStatus,
} from "../parser-draft.store";
import type { ParserDraftState } from "../parser-draft.store";
import type { ParserResult } from "@/features/parser/types";

// ── shared fixtures ─────────────────────────────────────────────────────

const baseState: ParserDraftState = {
  uid: "user-1",
  status: "ready",
  draft: { rawInput: "hello", result: null as ParserResult | null },
  hydrate: () => Promise.resolve(),
  setRawInput: () => undefined,
  setResult: () => undefined,
  clearDraft: () => Promise.resolve(),
  reset: () => undefined,
};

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
  it("selectRawInput returns draft.rawInput", () => {
    expect(selectRawInput(baseState)).toBe("hello");
  });

  it("selectResult returns draft.result", () => {
    expect(selectResult(baseState)).toBeNull();
  });

  it("selectStatus returns the status", () => {
    expect(selectStatus(baseState)).toBe("ready");
  });

  it("selectDraft returns the full draft", () => {
    expect(selectDraft(baseState)).toEqual({ rawInput: "hello", result: null });
  });
});

describe("derived selectors", () => {
  it("selectDraftIsReady returns true only when status is 'ready'", () => {
    const ready = { ...baseState, status: "ready" as const };
    const idle = { ...baseState, status: "idle" as const };
    const hydrating = { ...baseState, status: "hydrating" as const };
    const cleared = { ...baseState, status: "cleared" as const };

    expect(selectDraftIsReady(ready)).toBe(true);
    expect(selectDraftIsReady(idle)).toBe(false);
    expect(selectDraftIsReady(hydrating)).toBe(false);
    expect(selectDraftIsReady(cleared)).toBe(false);
  });

  it("selectDraftHasContent returns true when rawInput is non-empty", () => {
    const withInput = {
      ...baseState,
      draft: { rawInput: "data", result: null as ParserResult | null },
    };
    const empty = { ...baseState, draft: { rawInput: "", result: null as ParserResult | null } };
    expect(selectDraftHasContent(withInput)).toBe(true);
    expect(selectDraftHasContent(empty)).toBe(false);
  });

  it("selectDraftHasContent returns true when result is set even if rawInput is empty", () => {
    const withResult = {
      ...baseState,
      draft: { rawInput: "", result: { code: "X" } as ParserResult },
    };
    expect(selectDraftHasContent(withResult)).toBe(true);
  });

  it("selectDraftHasContent treats whitespace-only rawInput as empty", () => {
    const whitespace = {
      ...baseState,
      draft: { rawInput: "   \n  ", result: null as ParserResult | null },
    };
    expect(selectDraftHasContent(whitespace)).toBe(false);
  });

  it("selectDraftStatus returns the status", () => {
    expect(selectDraftStatus({ ...baseState, status: "ready" as const })).toBe("ready");
    expect(selectDraftStatus({ ...baseState, status: "hydrating" as const })).toBe("hydrating");
  });
});
