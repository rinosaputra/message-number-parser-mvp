import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { useParsingHistoryList } from "@/features/parsing-history/hooks/use-parsing-history-list";
import * as repo from "@/features/parsing-history/lib/firestore-parsing-records";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";

const SAMPLE_RECORD: ParsingRecord = {
  id: "doc-1",
  userId: "uid-1",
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

describe("useParsingHistoryList", () => {
  it("is disabled when uid is empty (does not call the repository)", async () => {
    const listSpy = vi.spyOn(repo, "listCurrentUserParsingRecords").mockResolvedValue([]);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useParsingHistoryList(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(listSpy).not.toHaveBeenCalled();

    // Ensure the query really never fires by advancing microtasks.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(listSpy).not.toHaveBeenCalled();
  });

  it("returns the repository's data on success", async () => {
    const listSpy = vi
      .spyOn(repo, "listCurrentUserParsingRecords")
      .mockResolvedValue([SAMPLE_RECORD]);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useParsingHistoryList("uid-1"), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(listSpy).toHaveBeenCalledTimes(1);
    expect(result.current.data).toEqual([SAMPLE_RECORD]);
  });

  it("surfaces the error when the repository throws", async () => {
    vi.spyOn(repo, "listCurrentUserParsingRecords").mockRejectedValue(new Error("boom"));

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useParsingHistoryList("uid-1"), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error).toBeInstanceOf(Error);
    expect((result.current.error as Error).message).toBe("boom");
  });

  it("uses parsingKeys.list(uid) as the query key", async () => {
    vi.spyOn(repo, "listCurrentUserParsingRecords").mockResolvedValue([]);

    const { client, wrapper } = makeWrapper();
    const { result } = renderHook(() => useParsingHistoryList("uid-1"), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const queries = client.getQueryCache().findAll();
    expect(queries).toHaveLength(1);
    expect(queries[0]!.queryKey).toEqual(["parsingRecords", "list", "uid-1"]);
  });
});

describe("useParsingHistoryList (cache reuse)", () => {
  it("returns the cached data on a second render without a second fetch", async () => {
    const listSpy = vi
      .spyOn(repo, "listCurrentUserParsingRecords")
      .mockResolvedValue([SAMPLE_RECORD]);

    const { client, wrapper } = makeWrapper();
    client.setQueryData(["parsingRecords", "list", "uid-1"], [SAMPLE_RECORD]);

    const { result } = renderHook(() => useParsingHistoryList("uid-1"), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toEqual([SAMPLE_RECORD]);
    expect(listSpy).not.toHaveBeenCalled();
  });

  it("refetches when the consumer calls refetch", async () => {
    const listSpy = vi
      .spyOn(repo, "listCurrentUserParsingRecords")
      .mockResolvedValue([SAMPLE_RECORD]);

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useParsingHistoryList("uid-1"), {
      wrapper,
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(listSpy).toHaveBeenCalledTimes(1);

    act(() => {
      void result.current.refetch();
    });

    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledTimes(2);
    });
  });
});
