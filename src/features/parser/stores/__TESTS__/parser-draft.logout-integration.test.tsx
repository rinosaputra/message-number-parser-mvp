import { describe, it, expect, vi, beforeAll, beforeEach, type MockedFunction } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { useEffect } from "react";

import { useLogout } from "@/features/auth/hooks/use-logout";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { auth } from "@/lib/firebase/firebase-auth";

const queryClientHolder = vi.hoisted(() => {
  // Importing inside vi.hoisted would still hit the TDZ for module imports.
  // Instead, expose a holder populated in beforeAll. The mock factory is
  // resolved before module evaluation completes, so the holder's getter
  // returns the instance that beforeAll writes into it.
  return {
    queryClientRef: { current: undefined as QueryClient | undefined },
  };
});

vi.mock("@/app/query-client", () => ({
  get queryClient() {
    return queryClientHolder.queryClientRef.current;
  },
}));

let sharedQueryClient: QueryClient;

vi.mock("@/features/auth/hooks/use-auth");
vi.mock("@/lib/firebase/firebase-auth", () => ({
  auth: {
    signOut: vi.fn(),
  },
  isUsingEmulators: false,
}));

const mockedUseAuth = useAuth as MockedFunction<typeof useAuth>;
const mockedSignOut = auth.signOut as MockedFunction<typeof auth.signOut>;

function LogoutButton() {
  const logout = useLogout();
  return <button onClick={() => void logout()}>Logout</button>;
}

function SetDraft() {
  const setRawInput = useParserDraftStore((s) => s.setRawInput);
  const setResult = useParserDraftStore((s) => s.setResult);

  useEffect(() => {
    setRawInput("H1=07x3");
    setResult({} as never);
  }, [setRawInput, setResult]);

  return null;
}

function renderHarness() {
  return render(
    <QueryClientProvider client={sharedQueryClient}>
      <MemoryRouter>
        <SetDraft />
        <LogoutButton />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("logout -> parser-draft store reset integration", () => {
  beforeAll(() => {
    sharedQueryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClientHolder.queryClientRef.current = sharedQueryClient;
  });

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    useParserDraftStore.getState().reset();
    sharedQueryClient.clear();
    vi.clearAllMocks();
    mockedSignOut.mockResolvedValue(undefined);
  });

  it("clears in-memory parser-draft store when logout completes", async () => {
    mockedUseAuth.mockReturnValue({
      user: { uid: "u-1", email: "u@example.com" } as never,
      isLoading: false,
      isAuthenticated: true,
    });

    renderHarness();

    await waitFor(() => {
      expect(useParserDraftStore.getState().draft.rawInput).toBe("H1=07x3");
      expect(useParserDraftStore.getState().draft.result).not.toBeNull();
    });

    fireEvent.click(screen.getByText("Logout"));

    await waitFor(() => {
      expect(mockedSignOut).toHaveBeenCalledTimes(1);
    });
    await waitFor(() => {
      const state = useParserDraftStore.getState();
      expect(state.draft.rawInput).toBe("");
      expect(state.draft.result).toBeNull();
      expect(state.uid).toBeNull();
      expect(state.status).toBe("idle");
    });
  });

  it("preserves TanStack Query data semantics - uses queryClient.clear()", async () => {
    mockedUseAuth.mockReturnValue({
      user: { uid: "u-2", email: "u2@example.com" } as never,
      isLoading: false,
      isAuthenticated: true,
    });

    const clearSpy = vi.spyOn(sharedQueryClient, "clear");

    renderHarness();

    await waitFor(() => {
      expect(useParserDraftStore.getState().draft.rawInput).toBe("H1=07x3");
    });

    fireEvent.click(screen.getByText("Logout"));

    await waitFor(() => {
      expect(clearSpy).toHaveBeenCalledTimes(1);
    });
  });

  it("still resets the draft store even if signOut throws", async () => {
    mockedUseAuth.mockReturnValue({
      user: { uid: "u-3", email: "u3@example.com" } as never,
      isLoading: false,
      isAuthenticated: true,
    });

    mockedSignOut.mockRejectedValue(new Error("network"));

    renderHarness();

    await waitFor(() => {
      expect(useParserDraftStore.getState().draft.rawInput).toBe("H1=07x3");
    });

    fireEvent.click(screen.getByText("Logout"));

    await waitFor(() => {
      const state = useParserDraftStore.getState();
      expect(state.draft.rawInput).toBe("");
      expect(state.draft.result).toBeNull();
      expect(state.uid).toBeNull();
      expect(state.status).toBe("idle");
    });
  });
});
