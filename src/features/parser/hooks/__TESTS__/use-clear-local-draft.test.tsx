import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { act, render } from "@testing-library/react";

import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { useClearLocalDraft } from "@/features/parser/hooks/use-clear-local-draft";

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

const mockedDelete = idbAdapter.delete as ReturnType<typeof vi.fn>;
const mockedSet = idbAdapter.set as ReturnType<typeof vi.fn>;

type ClearDraft = () => Promise<void>;

function Probe({
  uid,
  captureRef,
}: {
  uid: string | null;
  captureRef: React.MutableRefObject<ClearDraft | null>;
}) {
  const draft = useClearLocalDraft();
  useParserDraftStore.setState({ uid });
  React.useEffect(() => {
    captureRef.current = draft;
  }, [draft, captureRef]);
  return null;
}

describe("useClearLocalDraft", () => {
  let captureRef: React.MutableRefObject<ClearDraft | null>;

  beforeEach(() => {
    useParserDraftStore.getState().reset();
    vi.clearAllMocks();
    mockedDelete.mockResolvedValue(undefined);
    mockedSet.mockResolvedValue(undefined);
    captureRef = { current: null };
  });

  it("clears the in-memory draft and calls idbAdapter.delete when uid is set", async () => {
    useParserDraftStore.setState({
      uid: "user-1",
      status: "ready",
      draft: { rawInput: "stale", result: null },
    });
    mockedDelete.mockResolvedValueOnce(undefined);

    render(<Probe uid="user-1" captureRef={captureRef} />);
    await act(async () => {});
    const clearDraft = captureRef.current!;
    await act(async () => {
      await clearDraft();
    });

    const state = useParserDraftStore.getState();
    expect(state.draft).toEqual({ rawInput: "", result: null });
    expect(state.status).toBe("cleared");
    expect(mockedDelete).toHaveBeenCalledWith("mnp.draft.v1:user-1:parser-draft");
  });

  it("does not call idbAdapter.delete when uid is null but still resets in-memory state", async () => {
    useParserDraftStore.setState({
      uid: null,
      status: "ready",
      draft: { rawInput: "x", result: null },
    });

    render(<Probe uid={null} captureRef={captureRef} />);
    await act(async () => {});
    const clearDraft = captureRef.current!;
    await act(async () => {
      await clearDraft();
    });

    const state = useParserDraftStore.getState();
    expect(state.draft).toEqual({ rawInput: "", result: null });
    expect(state.status).toBe("cleared");
    expect(mockedDelete).not.toHaveBeenCalled();
  });

  it("does not throw when idbAdapter.delete rejects", async () => {
    useParserDraftStore.setState({
      uid: "user-2",
      status: "ready",
      draft: { rawInput: "data", result: null },
    });
    mockedDelete.mockRejectedValueOnce(new Error("idb-down"));

    render(<Probe uid="user-2" captureRef={captureRef} />);
    await act(async () => {});
    const clearDraft = captureRef.current!;

    await act(async () => {
      await expect(clearDraft()).resolves.toBeUndefined();
    });

    const state = useParserDraftStore.getState();
    expect(state.draft).toEqual({ rawInput: "", result: null });
    expect(state.status).toBe("cleared");
  });
});
