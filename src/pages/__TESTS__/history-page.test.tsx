/**
 * HistoryPage smoke test
 *
 * Mounts <HistoryPage /> inside a MemoryRouter + QueryClientProvider with
 * the auth + list hooks mocked. Verifies the three runtime states:
 *
 * - empty state when the list query returns an empty array
 * - populated state when the list query returns a record
 * - error state when the list query fails
 *
 * The auth hook is always returned as a signed-in user so the page
 * proceeds past the "auth not ready" guard.
 */

import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useParsingHistoryList } from "@/features/parsing-history/hooks/use-parsing-history-list";

import { HistoryPage } from "@/pages/history-page";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";
import type { AuthState } from "@/features/auth/lib/auth-context";

vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/features/parsing-history/hooks/use-parsing-history-list", () => ({
  useParsingHistoryList: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedUseList = vi.mocked(useParsingHistoryList);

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
  state: Partial<UseQueryResult<ParsingRecord[], Error>> = {},
): UseQueryResult<ParsingRecord[], Error> {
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
  } as UseQueryResult<ParsingRecord[], Error>;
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
    rawGroups: [],
    aggregatedRows: [],
    trace: [],
    warnings: 0,
    createdAt: fakeTimestamp(FIXED_NOW),
    updatedAt: fakeTimestamp(FIXED_NOW),
  };
}

function renderPage(): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("HistoryPage", () => {
  it("renders the empty state when the list query returns zero rows", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseList.mockReturnValue(makeQuery({ data: [], isSuccess: true, status: "success" }));

    renderPage();

    expect(screen.getByTestId("history-empty-state")).toBeInTheDocument();
    expect(screen.queryByTestId("history-list")).not.toBeInTheDocument();
    expect(screen.getByTestId("history-empty-create-link")).toHaveAttribute("href", "/parsing/new");
  });

  it("renders the list of records when the query returns data", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseList.mockReturnValue(
      makeQuery({
        data: [
          makeRecord("rec-1", "H1 — 2026-06-09 12:34"),
          makeRecord("rec-2", "H2 — 2026-06-08 09:00"),
        ],
        isSuccess: true,
        status: "success",
      }),
    );

    renderPage();

    const list = screen.getByTestId("history-list");
    const items = within(list).getAllByTestId("history-list-item");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("H1 — 2026-06-09 12:34");
    expect(items[0].closest("a")).toHaveAttribute("href", "/history/rec-1");
    expect(items[1].closest("a")).toHaveAttribute("href", "/history/rec-2");
  });

  it("renders the error state when the query fails", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseList.mockReturnValue(
      makeQuery({
        isError: true,
        error: new Error("Firestore is offline"),
        status: "error",
      }),
    );

    renderPage();

    const alert = screen.getByTestId("history-error-state");
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toContain("Firestore is offline");
    expect(screen.queryByTestId("history-list")).not.toBeInTheDocument();
  });

  it("renders the loading state while the query is pending", () => {
    mockedUseAuth.mockReturnValue(fakeAuth("uid-1"));
    mockedUseList.mockReturnValue(makeQuery({ isLoading: true, status: "pending" }));

    renderPage();

    expect(screen.getByText("Loading history...")).toBeInTheDocument();
    expect(screen.queryByTestId("history-list")).not.toBeInTheDocument();
    expect(screen.queryByTestId("history-empty-state")).not.toBeInTheDocument();
  });
});
