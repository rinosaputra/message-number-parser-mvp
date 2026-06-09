import { describe, it, expect, vi, beforeEach } from "vitest";
import { act, render } from "@testing-library/react";

import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { useParserDraftHydration } from "@/features/parser/hooks/use-parser-draft-hydration";

vi.mock("@/lib/storage/indexed-db-storage", () => ({
  scopeIdbKey: (key: string, uid: string) => `mnp.draft.v1:${uid}:${key}`,
  idbAdapter: {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
    clearForUser: vi.fn(),
  },
}));

import { idbAdapter } from "@/lib/storage/indexed-db-storage";

const mockedGet = idbAdapter.get as ReturnType<typeof vi.fn>;

function Probe({ uid }: { uid: string | null }) {
  useParserDraftHydration(uid);
  return null;
}

describe("useParserDraftHydration", () => {
  beforeEach(() => {
    useParserDraftStore.getState().reset();
    vi.clearAllMocks();
  });

  it("does not hydrate when uid is null", async () => {
    render(<Probe uid={null} />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(mockedGet).not.toHaveBeenCalled();
    expect(useParserDraftStore.getState().uid).toBeNull();
    expect(useParserDraftStore.getState().status).toBe("idle");
  });

  it("hydrates draft from idbAdapter when uid is provided", async () => {
    mockedGet.mockResolvedValueOnce(JSON.stringify({ rawInput: "saved", result: null }));

    render(<Probe uid="user-42" />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const state = useParserDraftStore.getState();
    expect(state.uid).toBe("user-42");
    expect(state.status).toBe("ready");
    expect(state.draft.rawInput).toBe("saved");
  });

  it("falls back to empty draft when idbAdapter returns null", async () => {
    mockedGet.mockResolvedValueOnce(null);

    render(<Probe uid="user-43" />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const state = useParserDraftStore.getState();
    expect(state.uid).toBe("user-43");
    expect(state.status).toBe("ready");
    expect(state.draft).toEqual({ rawInput: "", result: null });
  });

  it("falls back to empty draft when idbAdapter.get throws", async () => {
    mockedGet.mockRejectedValueOnce(new Error("idb-fail"));

    render(<Probe uid="user-44" />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    const state = useParserDraftStore.getState();
    expect(state.uid).toBe("user-44");
    expect(state.status).toBe("ready");
    expect(state.draft).toEqual({ rawInput: "", result: null });
  });

  it("re-hydrates when uid changes", async () => {
    mockedGet.mockResolvedValueOnce(JSON.stringify({ rawInput: "first", result: null }));
    const { rerender } = render(<Probe uid="user-1" />);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(useParserDraftStore.getState().draft.rawInput).toBe("first");

    mockedGet.mockResolvedValueOnce(JSON.stringify({ rawInput: "second", result: null }));
    rerender(<Probe uid="user-2" />);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const state = useParserDraftStore.getState();
    expect(state.uid).toBe("user-2");
    expect(state.draft.rawInput).toBe("second");
  });
});
