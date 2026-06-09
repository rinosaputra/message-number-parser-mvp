import { describe, it, expect, beforeEach, afterEach } from "vitest";

import { useUiPrefsStore, UI_PREFS_STORAGE_KEY, type UiPrefsState } from "../ui-prefs.store";

// ── helpers ──────────────────────────────────────────────────────────────

function resetStore() {
  useUiPrefsStore.setState({ selectedTab: "table" } satisfies Partial<UiPrefsState>);
}

function persistEntry(): Record<string, unknown> | null {
  const raw = globalThis.localStorage.getItem(UI_PREFS_STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
}

// ── tests ────────────────────────────────────────────────────────────────

describe("useUiPrefsStore", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    resetStore();
  });

  afterEach(() => {
    globalThis.localStorage.clear();
    resetStore();
  });

  it("defaults selectedTab to 'table'", () => {
    expect(useUiPrefsStore.getState().selectedTab).toBe("table");
  });

  it("setSelectedTab updates state immediately", () => {
    useUiPrefsStore.getState().setSelectedTab("json");
    expect(useUiPrefsStore.getState().selectedTab).toBe("json");
  });

  it("setSelectedTab persists the new tab to localStorage", () => {
    useUiPrefsStore.getState().setSelectedTab("trace");
    const entry = persistEntry();
    expect(entry).not.toBeNull();
    expect(entry).toEqual({
      state: { selectedTab: "trace" },
      version: 1,
    });
  });

  it("resetSelectedTab restores the default 'table'", () => {
    useUiPrefsStore.getState().setSelectedTab("raw-groups");
    expect(useUiPrefsStore.getState().selectedTab).toBe("raw-groups");

    useUiPrefsStore.getState().resetSelectedTab();
    expect(useUiPrefsStore.getState().selectedTab).toBe("table");
  });

  it("resetSelectedTab removes the persisted entry", () => {
    useUiPrefsStore.getState().setSelectedTab("json");
    expect(globalThis.localStorage.getItem(UI_PREFS_STORAGE_KEY)).not.toBeNull();

    useUiPrefsStore.getState().resetSelectedTab();
    expect(globalThis.localStorage.getItem(UI_PREFS_STORAGE_KEY)).toBeNull();
  });
});

describe("ui-prefs store persistence key", () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
    resetStore();
  });

  it("uses the documented storage key 'mnp.uiPrefs.v1'", () => {
    useUiPrefsStore.getState().setSelectedTab("table");
    const allKeys = Object.keys(globalThis.localStorage);
    expect(allKeys).toContain(UI_PREFS_STORAGE_KEY);
    expect(UI_PREFS_STORAGE_KEY).toBe("mnp.uiPrefs.v1");
  });

  it("never writes a uid, email, auth token, password, or refresh token", () => {
    // The store is intentionally non-UID-scoped. None of the
    // auth-shaped values below should ever be persisted by this store
    // even if a caller mistakenly passes them as a tab name — the type
    // system rejects them at compile time, and the runtime merge guard
    // rejects unknown strings.
    const sensitive: Array<{ key: string; value: string }> = [
      { key: "uid-1", value: "uid-fake-user" },
      { key: "email", value: "user@example.com" },
      { key: "token", value: "ya29.fake-access-token" },
      { key: "refresh", value: "1//fake-refresh-token" },
      { key: "password", value: "hunter2" },
    ];

    useUiPrefsStore.getState().setSelectedTab("json");

    const allKeys = Object.keys(globalThis.localStorage);
    const allValues = allKeys.map((k) => globalThis.localStorage.getItem(k) ?? "").join("\n");

    for (const sample of sensitive) {
      expect(allValues).not.toContain(sample.value);
      expect(allKeys).not.toContain(sample.key);
    }
  });
});
