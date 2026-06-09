import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { useSaveParsingRecord } from "@/features/parsing-history/hooks/use-save-parsing-record";
import * as repo from "@/features/parsing-history/lib/firestore-parsing-records";
import type {
  ParsingRecord,
  ParsingRecordInput,
} from "@/features/parsing-history/types/parsing-record";

const SAMPLE_INPUT: ParsingRecordInput = {
  title: "T1",
  code: "H1",
  rawInput: "H1=",
  summary: {
    code: "H1",
    sourceRows: 0,
    extractedGroups: 0,
    atomicItems: 0,
    totalQuantity: 0,
    warnings: 0,
  },
  rawGroups: [],
  aggregatedRows: [],
  trace: [],
  warnings: 0,
};

const CREATED_RECORD: ParsingRecord = {
  ...SAMPLE_INPUT,
  id: "doc-new",
  userId: "uid-1",
  createdAt: { toDate: () => new Date(0) } as never,
  updatedAt: { toDate: () => new Date(0) } as never,
};

function makeWrapper() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity },
      mutations: { retry: false },
    },
  });
  return {
    client,
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useSaveParsingRecord", () => {
  it("calls createParsingRecord and returns the new record", async () => {
    const createSpy = vi.spyOn(repo, "createParsingRecord").mockResolvedValue(CREATED_RECORD);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useSaveParsingRecord("uid-1"), {
      wrapper,
    });

    let returned: ParsingRecord | undefined;
    await act(async () => {
      returned = await result.current.mutateAsync(SAMPLE_INPUT);
    });

    expect(createSpy).toHaveBeenCalledWith(SAMPLE_INPUT);
    expect(returned).toEqual(CREATED_RECORD);
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });

  it("invalidates parsingKeys.list(uid) on success", async () => {
    vi.spyOn(repo, "createParsingRecord").mockResolvedValue(CREATED_RECORD);

    const { client, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(client, "invalidateQueries");

    // Prime the list query so it lives in the cache.
    client.setQueryData(["parsingRecords", "list", "uid-1"], []);

    const { result } = renderHook(() => useSaveParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync(SAMPLE_INPUT);
    });

    await waitFor(() => {
      expect(invalidateSpy).toHaveBeenCalled();
    });

    const listInvalidation = invalidateSpy.mock.calls.find(([opts]) => {
      const queryKey = (opts as { queryKey?: readonly unknown[] } | undefined)?.queryKey;
      return (
        Array.isArray(queryKey) &&
        JSON.stringify(queryKey) === JSON.stringify(["parsingRecords", "list", "uid-1"])
      );
    });
    expect(listInvalidation).toBeDefined();
  });

  it("surfaces the error when createParsingRecord throws", async () => {
    vi.spyOn(repo, "createParsingRecord").mockRejectedValue(new Error("create failed"));

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useSaveParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      try {
        await result.current.mutateAsync(SAMPLE_INPUT);
      } catch {
        // expected
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect((result.current.error as Error).message).toBe("create failed");
  });

  it("does not invalidate the list when the mutation fails", async () => {
    vi.spyOn(repo, "createParsingRecord").mockRejectedValue(new Error("nope"));

    const { client, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(client, "invalidateQueries");

    const { result } = renderHook(() => useSaveParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      try {
        await result.current.mutateAsync(SAMPLE_INPUT);
      } catch {
        // expected
      }
    });

    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});
