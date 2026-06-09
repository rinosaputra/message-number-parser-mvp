import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

/** Tabs the parser result view can display. */
export type ParserTab = "table" | "raw-groups" | "json" | "trace";

const PARSER_TABS: readonly ParserTab[] = ["table", "raw-groups", "json", "trace"];

const DEFAULT_TAB: ParserTab = "table";

function isParserTab(value: unknown): value is ParserTab {
  return typeof value === "string" && (PARSER_TABS as readonly string[]).includes(value);
}

/** State shape for the UI preferences store. */
export interface UiPrefsState {
  /** Currently selected parser-result tab. */
  selectedTab: ParserTab;
  /** Replace the active tab. Narrows the type at the boundary. */
  setSelectedTab: (tab: ParserTab) => void;
  /** Restore the default tab ("table"). */
  resetSelectedTab: () => void;
}

/**
 * Storage key under `localStorage`. Intentionally not UID-scoped —
 * UI preferences are non-sensitive and follow the browser, not the
 * authenticated account. Do not store auth tokens, refresh tokens,
 * passwords, or Firebase user objects at this key.
 */
export const UI_PREFS_STORAGE_KEY = "mnp.uiPrefs.v1";

/**
 * `localStorage` adapter for `zustand/middleware/persist`. Typed as
 * `StateStorage` so the middleware accepts it directly.
 */
const storage: StateStorage = {
  getItem: (name) => {
    try {
      return globalThis.localStorage?.getItem(name) ?? null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      globalThis.localStorage?.setItem(name, value);
    } catch {
      // best-effort; quota errors and disabled storage are non-fatal
    }
  },
  removeItem: (name) => {
    try {
      globalThis.localStorage?.removeItem(name);
    } catch {
      // best-effort
    }
  },
};

/**
 * UI preferences store — persists the active parser-result tab across
 * refreshes via `localStorage`. Persist middleware is configured with
 * `skipHydration: true` so a future hydration orchestration hook can
 * drive rehydration deterministically (Group 5 seam).
 */
export const useUiPrefsStore = create<UiPrefsState>()(
  persist(
    (set, _get, store) => ({
      selectedTab: DEFAULT_TAB,
      setSelectedTab: (tab) => set({ selectedTab: tab }),
      resetSelectedTab: () => {
        set({ selectedTab: DEFAULT_TAB });
        // Clear the persisted entry so a fresh page load sees the
        // default tab (not the prior user's choice). The default is
        // also the value we just wrote, so this is semantically
        // equivalent to "forget the preference entirely".
        void store.persist.clearStorage();
      },
    }),
    {
      name: UI_PREFS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: (state) => ({ selectedTab: state.selectedTab }),
      skipHydration: true,
      // Defensive merge: if a future version adds a new tab, fall back
      // to the default rather than carrying an unknown string into the
      // UI.
      merge: (persisted, current) => {
        const incoming = (persisted as Partial<UiPrefsState> | undefined) ?? {};
        return {
          ...current,
          selectedTab: isParserTab(incoming.selectedTab)
            ? incoming.selectedTab
            : current.selectedTab,
        };
      },
    },
  ),
);
