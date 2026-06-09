/**
 * SaveParsingCard integration test
 *
 * Mounts <SaveParsingCard /> inside a MemoryRouter and a QueryClientProvider
 * seeded with a fake user and a fake result in the parser-draft store. A
 * `vi.fn()` TanStack Query mutation captures the input so we can assert
 * what would be sent to Firestore.
 *
 * The test verifies:
 * - The title input is pre-filled from the result code.
 * - The Save button is enabled when there is a result.
 * - Clicking it calls the mutation with the correct payload.
 * - On success, a "Saved" alert plus a "View in history" link appear.
 */

import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";

import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { useSaveParsingRecord } from "@/features/parsing-history/hooks/use-save-parsing-record";
import { useAuth } from "@/features/auth/hooks/use-auth";

import { SaveParsingCard } from "@/features/parsing-history/components/save-parsing-card";
import type {
  ParsingRecord,
  ParsingRecordInput,
} from "@/features/parsing-history/types/parsing-record";
import type { AuthState } from "@/features/auth/lib/auth-context";

// Mock the auth + mutation hooks so the test stays self-contained.
vi.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/features/parsing-history/hooks/use-save-parsing-record", () => ({
  useSaveParsingRecord: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedUseSave = vi.mocked(useSaveParsingRecord);

/** Reuse the same fixed clock that the helper test uses. */
const FIXED_NOW = new Date("2026-06-09T12:34:00Z");

function fakeUser(uid: string): AuthState {
  return {
    user: { uid, email: "tester@example.com" } as never,
    isLoading: false,
    isAuthenticated: true,
  };
}

function seedDraft(code: string, rawInput: string): void {
  useParserDraftStore.setState({
    draft: {
      rawInput,
      result: {
        code,
        rawGroups: [{ value: "07", breakdown: [2], quantity: 2 }],
        aggregatedRows: [{ value: "07", breakdown: [2], quantity: 2 }],
        trace: [{ rowIndex: 0, rawRow: "07x2", groups: ["07"] }],
        summary: {
          code,
          sourceRows: 1,
          extractedGroups: 1,
          atomicItems: 1,
          totalQuantity: 2,
          warnings: 0,
        },
        errors: [],
      },
    },
  });
}

function makeMutation(
  mutate: (input: ParsingRecordInput) => void,
  state: Partial<UseMutationResult<ParsingRecord, Error, ParsingRecordInput>> = {},
): UseMutationResult<ParsingRecord, Error, ParsingRecordInput> {
  return {
    mutate,
    mutateAsync: async (input: ParsingRecordInput) => {
      mutate(input);
      return {} as ParsingRecord;
    },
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
  } as unknown as UseMutationResult<ParsingRecord, Error, ParsingRecordInput>;
}

function renderCard(): void {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <SaveParsingCard />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("SaveParsingCard", () => {
  it("shows the empty-state message when there is no result", () => {
    useParserDraftStore.setState({
      draft: { rawInput: "", result: null },
    });
    mockedUseAuth.mockReturnValue(fakeUser("uid-1"));
    mockedUseSave.mockReturnValue(makeMutation(() => undefined));

    renderCard();
    expect(screen.getByTestId("save-parsing-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("save-parsing-button")).not.toBeInTheDocument();
  });

  it("pre-fills the title from the result code and saves the payload on click", async () => {
    seedDraft("H1", "H1=07x2");
    mockedUseAuth.mockReturnValue(fakeUser("uid-1"));
    const mutate = vi.fn();
    mockedUseSave.mockReturnValue(makeMutation(mutate));

    renderCard();

    // Title input exists and is pre-filled (the helper uses the fixed
    // clock for tests; we just assert it starts with the code prefix).
    const input = screen.getByTestId("parsing-title-input") as HTMLInputElement;
    expect(input.value).toMatch(/^H1\s+—\s+/);

    const button = screen.getByTestId("save-parsing-button");
    expect(button).not.toBeDisabled();
    fireEvent.click(button);

    await waitFor(() => expect(mutate).toHaveBeenCalledTimes(1));
    const payload = mutate.mock.calls[0]?.[0] as ParsingRecordInput;
    expect(payload.code).toBe("H1");
    expect(payload.rawInput).toBe("H1=07x2");
    expect(payload.aggregatedRows).toEqual([{ value: "07", breakdown: [2], quantity: 2 }]);
  });

  it("renders the success alert and a view-in-history link when the mutation succeeds", () => {
    seedDraft("H1", "H1=07x2");
    mockedUseAuth.mockReturnValue(fakeUser("uid-1"));

    const savedRecord = {
      id: "record-123",
      userId: "uid-1",
      title: "H1 — 2026-06-09 12:34",
      code: "H1",
      rawInput: "H1=07x2",
      summary: {
        code: "H1",
        sourceRows: 1,
        extractedGroups: 1,
        atomicItems: 1,
        totalQuantity: 2,
        warnings: 0,
      },
      rawGroups: [],
      aggregatedRows: [],
      trace: [],
      warnings: 0,
      createdAt: {
        toDate: () => FIXED_NOW,
        toMillis: () => FIXED_NOW.getTime(),
        seconds: FIXED_NOW.getTime() / 1000,
        nanoseconds: 0,
      } as never,
      updatedAt: {
        toDate: () => FIXED_NOW,
        toMillis: () => FIXED_NOW.getTime(),
        seconds: FIXED_NOW.getTime() / 1000,
        nanoseconds: 0,
      } as never,
    } satisfies ParsingRecord;

    mockedUseSave.mockReturnValue(
      makeMutation(() => undefined, {
        isSuccess: true,
        data: savedRecord,
        status: "success",
      }),
    );

    renderCard();

    expect(screen.getByTestId("save-parsing-success")).toBeInTheDocument();
    const link = screen.getByTestId("save-parsing-view-link");
    expect(link).toHaveAttribute("href", "/history/record-123");
  });

  it("renders the error alert when the mutation fails", () => {
    seedDraft("H1", "H1=07x2");
    mockedUseAuth.mockReturnValue(fakeUser("uid-1"));
    mockedUseSave.mockReturnValue(
      makeMutation(() => undefined, {
        isError: true,
        error: new Error("Firestore is offline"),
        status: "error",
      }),
    );

    renderCard();

    const alert = screen.getByTestId("save-parsing-error");
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toContain("Firestore is offline");
  });
});
