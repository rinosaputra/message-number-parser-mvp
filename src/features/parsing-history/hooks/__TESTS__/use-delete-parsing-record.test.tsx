import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { useDeleteParsingRecord } from "@/features/parsing-history/hooks/use-delete-parsing-record";
import * as repo from "@/features/parsing-history/lib/firestore-parsing-records";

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

function findInvalidation(spy: ReturnType<typeof vi.spyOn>, expectedKey: readonly unknown[]) {
  return spy.mock.calls.find(([opts]: [unknown]) => {
    const queryKey = (opts as { queryKey?: readonly unknown[] } | undefined)?.queryKey;
    return Array.isArray(queryKey) && JSON.stringify(queryKey) === JSON.stringify(expectedKey);
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useDeleteParsingRecord", () => {
  it("calls deleteCurrentUserParsingRecord with the mutated id", async () => {
    const deleteSpy = vi.spyOn(repo, "deleteCurrentUserParsingRecord").mockResolvedValue();

    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useDeleteParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync("doc-9");
    });

    expect(deleteSpy).toHaveBeenCalledWith("doc-9");
  });

  it("invalidates both list(uid) and detail(uid, mutatedId) on success", async () => {
    vi.spyOn(repo, "deleteCurrentUserParsingRecord").mockResolvedValue();

    const { client, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(client, "invalidateQueries");

    const { result } = renderHook(() => useDeleteParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync("doc-9");
    });

    await waitFor(() => {
      expect(invalidateSpy).toHaveBeenCalled();
    });

    const listCall = findInvalidation(invalidateSpy, ["parsingRecords", "list", "uid-1"]);
    const detailCall = findInvalidation(invalidateSpy, [
      "parsingRecords",
      "detail",
      "uid-1",
      "doc-9",
    ]);
    expect(listCall).toBeDefined();
    expect(detailCall).toBeDefined();
  });

  it("uses the *mutated* id for the detail invalidation, not a static one", async () => {
    vi.spyOn(repo, "deleteCurrentUserParsingRecord").mockResolvedValue();

    const { client, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(client, "invalidateQueries");

    const { result } = renderHook(() => useDeleteParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync("doc-XYZ");
    });

    await waitFor(() => {
      expect(invalidateSpy).toHaveBeenCalled();
    });

    const detailCall = findInvalidation(invalidateSpy, [
      "parsingRecords",
      "detail",
      "uid-1",
      "doc-XYZ",
    ]);
    expect(detailCall).toBeDefined();

    // And nothing was invalidated for a different id.
    const wrongIdCall = findInvalidation(invalidateSpy, [
      "parsingRecords",
      "detail",
      "uid-1",
      "doc-other",
    ]);
    expect(wrongIdCall).toBeUndefined();
  });

  it("surfaces the error and skips invalidation on failure", async () => {
    vi.spyOn(repo, "deleteCurrentUserParsingRecord").mockRejectedValue(new Error("denied"));

    const { client, wrapper } = makeWrapper();
    const invalidateSpy = vi.spyOn(client, "invalidateQueries");

    const { result } = renderHook(() => useDeleteParsingRecord("uid-1"), {
      wrapper,
    });

    await act(async () => {
      try {
        await result.current.mutateAsync("doc-9");
      } catch {
        // expected
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect((result.current.error as Error).message).toBe("denied");
    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});
