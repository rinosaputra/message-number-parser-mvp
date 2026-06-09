/**
 * ParsingDetailPage smoke test
 *
 * Mounts <ParsingDetailPage /> inside a MemoryRouter + QueryClientProvider
 * with the auth + detail + delete hooks mocked. Verifies the four
 * runtime states:
 *
 * - loading state when the query is pending
 * - "Record not found" when the query resolves to `null`
 * - error state when the query fails
 * - populated state when the query resolves to a record (renders
 *   `ParsingDetailView` and its delete button)
 * - delete confirmation flow: opening the dialog, confirming fires the
 *   redirect mutation, cancelling closes the dialog without firing.
 */

import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useParsingHistoryDetail } from "@/features/parsing-history/hooks/use-parsing-history-detail";
import { useDeleteParsingRecordWithRedirect } from "@/features/parsing-history/hooks/use-delete-parsing-record-with-redirect";

import { ParsingDetailPage } from "@/pages/parsing-detail-page";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";
import type { AuthState } from "@/features/auth/lib/auth-context";

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/features/parsing-history/hooks/use-parsing-history-detail", () => ({
  useParsingHistoryDetail: vi.fn(),
}));

vi.mock("@/features/parsing-history/hooks/use-delete-parsing-record-with-redirect", () => ({
  useDeleteParsingRecordWithRedirect: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedUseDetail = vi.mocked(useParsingHistoryDetail);
const mockedUseDeleteWithRedirect = vi.mocked(useDeleteParsingRecordWithRedirect);

const FIXED_NOW = new Date("2026-06-09T12:34:00Z");

function fakeAuth(uid: string): AuthState {
  return {
    user: { uid, email: "tester@example.com" } as never,
    isLoading: false,
    isAuthenticated: true,
  };
}

function fakeTimestamp(date: Date) {
  return {
    toDate: () => date,
    toMillis: () => date.getTime(),
    seconds: Math.floor(date.getTime() / 1000),
    nanoseconds: 0,
  } as never;
}

function makeQuery(
  state: Partial<UseQueryResult<ParsingRecord | null, Error>> = {},
): UseQueryResult<ParsingRecord | null, Error> {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
    isPending: false,
    isFetching: false,
    isFetched: false,
    isStale: false,
    refetch: () => Promise.resolve({} as never),
    status: "pending",
    fetchStatus: "idle",
    dataUpdatedAt: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    ...state,
  } as UseQueryResult<ParsingRecord | null, Error>;
}

function makeRecord(id: string, title: string): ParsingRecord {
  return {
    id,
    userId: "uid-1",
    title,
    code: "H1",
    rawInput: "H1=07x2",
    summary: {
      code: "H1",
      sourceRows: 12,
      extractedGroups: 13,
      atomicItems: 93,
      totalQuantity: 395,
      warnings: 0,
    },
    rawGroups: [{ value: "07", breakdown: [2], quantity: 2 }],
    aggregatedRows: [{ value: "07", breakdown: [2], quantity: 2 }],
    trace: [{ rowIndex: 0, rawRow: "07x2", groups: ["07"] }],
    warnings: 0,
    createdAt: fakeTimestamp(FIXED_NOW),
    updatedAt: fakeTimestamp(FIXED_NOW),
  };
}

function fakeDeleteMutation(
  deleteAndRedirect: (id: string) => void,
  state: Partial<UseMutationResult<void, Error, string>> = {},
): UseMutationResult<void, Error, string> & {
  deleteAndRedirect: (id: string) => void;
} {
  return {
    mutate: (id: string) => deleteAndRedirect(id),
    mutateAsync: async (id: string) => {
      deleteAndRedirect(id);
    },
    deleteAndRedirect,
    data: undefined,
    error: null,
    variables: undefined,
    isIdle: true,
    isPending: false,
    isError: false,
    isSuccess: false,
    reset: () => undefined,
    status: "idle",
    failureCount: 0,
    failureReason: null,
    context: undefined,
    submittedAt: 0,
    ...state,
  } as UseMutationResult<void, Error, string> & {
    deleteAndRedirect: (id: string) => void;
  };
}

function renderPage(initialPath = "/history/rec-1"): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/history" element={<div data-testid="history-page" />} />
          <Route path="/history/:parsingId" element={<ParsingDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ParsingDetailPage", () => {
  it("renders the loading state while the detail query is pending", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(makeQuery({ isLoading: true, status: "pending" }));
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(() => undefined));

    renderPage();

    expect(screen.getByText("Loading history...")).toBeInTheDocument();
    expect(screen.queryByTestId("parsing-detail-view")).not.toBeInTheDocument();
    expect(screen.queryByTestId("parsing-detail-not-found")).not.toBeInTheDocument();
  });

  it("renders the loading state while auth is still hydrating", () => {
    mockedUseAuth.mockReturnValue({
      user: null,
      isLoading: true,
      isAuthenticated: false,
    });
    mockedUseDetail.mockReturnValue(makeQuery());
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(() => undefined));

    renderPage();

    expect(screen.getByText("Loading history...")).toBeInTheDocument();
    expect(screen.queryByTestId("parsing-detail-view")).not.toBeInTheDocument();
  });

  it("renders the error state when the detail query fails", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(
      makeQuery({
        isError: true,
        error: new Error("Firestore is offline"),
        status: "error",
      }),
    );
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(() => undefined));

    renderPage();

    const alert = screen.getByTestId("history-error-state");
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toContain("Firestore is offline");
    expect(screen.queryByTestId("parsing-detail-view")).not.toBeInTheDocument();
  });

  it("renders the 'Record not found' state when the query resolves to null", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(makeQuery({ data: null, isSuccess: true, status: "success" }));
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(() => undefined));

    renderPage();

    expect(screen.getByTestId("parsing-detail-not-found")).toBeInTheDocument();
    expect(screen.queryByTestId("parsing-detail-view")).not.toBeInTheDocument();
  });

  it("renders the populated detail view when the query resolves to a record", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(
      makeQuery({
        data: makeRecord("rec-1", "H1 — 2026-06-09 12:34"),
        isSuccess: true,
        status: "success",
      }),
    );
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(() => undefined));

    renderPage();

    expect(screen.getByTestId("parsing-detail-view")).toBeInTheDocument();
    expect(screen.getByTestId("parsing-detail-title").textContent).toBe("H1 — 2026-06-09 12:34");
    expect(screen.getByTestId("parsing-detail-delete-button")).toBeInTheDocument();
  });

  it("opens the delete dialog when the delete button is clicked", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(
      makeQuery({
        data: makeRecord("rec-1", "H1 — 2026-06-09 12:34"),
        isSuccess: true,
        status: "success",
      }),
    );
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(() => undefined));

    renderPage();

    fireEvent.click(screen.getByTestId("parsing-detail-delete-button"));

    // The dialog title text is rendered when the dialog opens.
    expect(screen.getByText("Delete this record?")).toBeInTheDocument();
    expect(screen.getByTestId("confirm-delete-parsing")).toBeInTheDocument();
  });

  it("fires the redirect mutation when the delete dialog is confirmed", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(
      makeQuery({
        data: makeRecord("rec-1", "H1 — 2026-06-09 12:34"),
        isSuccess: true,
        status: "success",
      }),
    );
    const deleteAndRedirect = vi.fn();
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(deleteAndRedirect));

    renderPage();

    fireEvent.click(screen.getByTestId("parsing-detail-delete-button"));
    fireEvent.click(screen.getByTestId("confirm-delete-parsing"));

    expect(deleteAndRedirect).toHaveBeenCalledWith("rec-1");
  });

  it("does not fire the redirect mutation when the delete dialog is cancelled", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseDetail.mockReturnValue(
      makeQuery({
        data: makeRecord("rec-1", "H1 — 2026-06-09 12:34"),
        isSuccess: true,
        status: "success",
      }),
    );
    const deleteAndRedirect = vi.fn();
    mockedUseDeleteWithRedirect.mockReturnValue(fakeDeleteMutation(deleteAndRedirect));

    renderPage();

    fireEvent.click(screen.getByTestId("parsing-detail-delete-button"));
    fireEvent.click(screen.getByText("Cancel"));

    expect(deleteAndRedirect).not.toHaveBeenCalled();
  });
});
