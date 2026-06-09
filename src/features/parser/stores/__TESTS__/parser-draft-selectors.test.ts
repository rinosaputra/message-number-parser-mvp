import { describe, it, expect } from "vitest";

import { selectDraftIsReady, type ParserDraftState } from "../parser-draft.store";

function makeState(overrides: Partial<ParserDraftState> = {}): ParserDraftState {
  return {
    uid: null,
    status: "idle",
    draft: { rawInput: "", result: null },
    hydrate: () => Promise.resolve(),
    setRawInput: () => undefined,
    setResult: () => undefined,
    clearDraft: () => Promise.resolve(),
    reset: () => undefined,
    ...overrides,
  };
}

describe("selectDraftIsReady", () => {
  it("returns false when status is idle", () => {
    const state = makeState({ uid: "u-1", status: "idle" });
    expect(selectDraftIsReady(state)).toBe(false);
  });

  it("returns false when status is hydrating", () => {
    const state = makeState({ uid: "u-1", status: "hydrating" });
    expect(selectDraftIsReady(state)).toBe(false);
  });

  it("returns false when uid is null even if status is ready", () => {
    const state = makeState({ uid: null, status: "ready" });
    expect(selectDraftIsReady(state)).toBe(false);
  });

  it("returns true when status is ready and uid is set", () => {
    const state = makeState({ uid: "u-1", status: "ready" });
    expect(selectDraftIsReady(state)).toBe(true);
  });

  it("returns false when status is cleared and uid is set", () => {
    const state = makeState({ uid: "u-1", status: "cleared" });
    expect(selectDraftIsReady(state)).toBe(false);
  });
});
