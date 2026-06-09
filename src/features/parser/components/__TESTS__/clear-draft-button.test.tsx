import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { ClearDraftButton } from "@/features/parser/components/clear-draft-button";
import type { DraftAdapter } from "@/lib/storage/indexed-db-storage";

function makeAdapter(initial: string | null = null): {
  adapter: DraftAdapter<string>;
  store: Map<string, string>;
} {
  const store = new Map<string, string>();
  if (initial !== null) store.set("seed", initial);
  return {
    store,
    adapter: {
      get: vi.fn(async (key: string) => store.get(key) ?? null),
      set: vi.fn(async (key: string, value: string) => {
        store.set(key, value);
      }),
      delete: vi.fn(async (key: string) => {
        store.delete(key);
      }),
      clearForUser: vi.fn(async () => undefined),
    },
  };
}

describe("ClearDraftButton", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders nothing when there is no draft content", () => {
    const { adapter } = makeAdapter();
    const draftStore = createParserDraftStore({ adapter });

    // No hydrate, no draft content → store defaults
    render(<ClearDraftButton />);
    // Hooked into the singleton, not the local one — that's fine for this case
    // because the singleton also has no content.
    expect(screen.queryByRole("button", { name: /clear draft/i })).toBeNull();
    void draftStore;
  });

  it("shows the trigger when the global draft store has content and a uid", async () => {
    const { adapter } = makeAdapter();
    const draftStore = createParserDraftStore({ adapter });

    // Simulate hydration completion with content.
    await act(async () => {
      await draftStore.getState().hydrate("u-1");
    });
    act(() => {
      draftStore.getState().setRawInput("30x3");
    });

    // The component reads the singleton, so inject the same data into it.
    const { useParserDraftStore } = await import("@/features/parser/stores/parser-draft.store");
    await act(async () => {
      await useParserDraftStore.getState().hydrate("u-1");
    });
    act(() => {
      useParserDraftStore.setState((s) => ({
        ...s,
        draft: { rawInput: "30x3", result: null },
      }));
    });

    render(<ClearDraftButton />);
    expect(screen.getByRole("button", { name: /clear local draft/i })).toBeInTheDocument();

    // Reset singleton to avoid bleed.
    act(() => {
      useParserDraftStore.getState().reset();
    });
  });

  it("opens the confirmation dialog when the trigger is clicked", async () => {
    const { useParserDraftStore } = await import("@/features/parser/stores/parser-draft.store");
    await act(async () => {
      await useParserDraftStore.getState().hydrate("u-1");
    });
    act(() => {
      useParserDraftStore.setState((s) => ({
        ...s,
        draft: { rawInput: "30x3", result: null },
      }));
    });

    const user = userEvent.setup();
    render(<ClearDraftButton />);
    await user.click(screen.getByRole("button", { name: /clear local draft/i }));

    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    act(() => {
      useParserDraftStore.getState().reset();
    });
  });

  it("does not clear the draft if the user cancels", async () => {
    const { useParserDraftStore } = await import("@/features/parser/stores/parser-draft.store");
    await act(async () => {
      await useParserDraftStore.getState().hydrate("u-1");
    });
    act(() => {
      useParserDraftStore.setState((s) => ({
        ...s,
        draft: { rawInput: "30x3", result: null },
      }));
    });

    const user = userEvent.setup();
    render(<ClearDraftButton />);
    await user.click(screen.getByRole("button", { name: /clear local draft/i }));
    await user.click(screen.getByRole("button", { name: /cancel/i }));

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });
    expect(useParserDraftStore.getState().draft.rawInput).toBe("30x3");

    act(() => {
      useParserDraftStore.getState().reset();
    });
  });

  it("clears the draft when the user confirms", async () => {
    const { useParserDraftStore } = await import("@/features/parser/stores/parser-draft.store");
    await act(async () => {
      await useParserDraftStore.getState().hydrate("u-1");
    });
    act(() => {
      useParserDraftStore.setState((s) => ({
        ...s,
        draft: { rawInput: "30x3", result: null },
      }));
    });

    const user = userEvent.setup();
    render(<ClearDraftButton />);
    await user.click(screen.getByRole("button", { name: /clear local draft/i }));

    // The alert dialog has a "Clear draft" destructive confirm button.
    const confirm = await screen.findByRole("button", {
      name: /clear draft/i,
    });
    await user.click(confirm);

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
    });
    await waitFor(() => {
      expect(useParserDraftStore.getState().draft.rawInput).toBe("");
    });

    act(() => {
      useParserDraftStore.getState().reset();
    });
  });
});
