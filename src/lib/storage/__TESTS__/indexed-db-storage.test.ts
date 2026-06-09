import { describe, it, expect, beforeEach } from "vitest";

import { clear } from "idb-keyval";

import { scopeIdbKey, idbAdapter, type DraftAdapter } from "../indexed-db-storage";

// ── fake adapter factory ────────────────────────────────────────────────

function createFakeAdapter(): {
  adapter: DraftAdapter<string>;
  store: Map<string, string>;
} {
  const store = new Map<string, string>();
  const adapter: DraftAdapter<string> = {
    get: async (k) => store.get(k) ?? null,
    set: async (k, v) => {
      store.set(k, v);
    },
    delete: async (k) => {
      store.delete(k);
    },
    clearForUser: async (uid) => {
      for (const k of Array.from(store.keys())) {
        if (k.includes(uid)) store.delete(k);
      }
    },
  };
  return { adapter, store };
}

// ── scopeIdbKey ──────────────────────────────────────────────────────────

describe("scopeIdbKey", () => {
  it("returns the namespaced key", () => {
    expect(scopeIdbKey("parser-draft", "user-1")).toBe("message-number-parser:user-1:parser-draft");
  });

  it("produces different keys for different uids", () => {
    expect(scopeIdbKey("parser-draft", "a")).not.toBe(scopeIdbKey("parser-draft", "b"));
  });
});

// ── idbAdapter integration (real idb-keyval) ─────────────────────────────

// NOTE: jsdom does not provide IndexedDB. These tests require either:
//   - a real browser (Playwright E2E in tests/e2e/), or
//   - a dedicated IndexedDB environment with fake-indexeddb installed.
// Skipped in the default jsdom Vitest run to avoid "indexedDB is not defined".
describe.skip("idbAdapter (real idb-keyval)", () => {
  beforeEach(async () => {
    await clear();
  });

  it("round-trips a value through IndexedDB", async () => {
    const key = scopeIdbKey("parser-draft", "user-1");
    await idbAdapter.set(key, "hello");
    const got = await idbAdapter.get(key);
    expect(got).toBe("hello");
  });

  it("returns null when no value is stored", async () => {
    const got = await idbAdapter.get(scopeIdbKey("parser-draft", "absent"));
    expect(got).toBeNull();
  });

  it("deletes a value", async () => {
    const key = scopeIdbKey("parser-draft", "user-1");
    await idbAdapter.set(key, "bye");
    await idbAdapter.delete(key);
    const got = await idbAdapter.get(key);
    expect(got).toBeNull();
  });

  it("clearForUser removes only the given user", async () => {
    await idbAdapter.set(scopeIdbKey("parser-draft", "user-1"), "kept-or-not?");
    await idbAdapter.set(scopeIdbKey("parser-draft", "user-1"), "1");
    await idbAdapter.set(scopeIdbKey("parser-draft", "user-2"), "2");

    await idbAdapter.clearForUser("user-1");

    expect(await idbAdapter.get(scopeIdbKey("parser-draft", "user-1"))).toBeNull();
    expect(await idbAdapter.get(scopeIdbKey("parser-draft", "user-2"))).toBe("2");
  });
});

// ── fake adapter (in-memory) ────────────────────────────────────────────

describe("DraftAdapter (in-memory fake)", () => {
  it("get returns null when no value is stored", async () => {
    const { adapter } = createFakeAdapter();
    const got = await adapter.get("k");
    expect(got).toBeNull();
  });

  it("set then get returns the value", async () => {
    const { adapter } = createFakeAdapter();
    await adapter.set("k", "v");
    expect(await adapter.get("k")).toBe("v");
  });

  it("delete removes the value", async () => {
    const { adapter } = createFakeAdapter();
    await adapter.set("k", "v");
    await adapter.delete("k");
    expect(await adapter.get("k")).toBeNull();
  });

  it("clearForUser removes only matching keys", async () => {
    const { adapter, store } = createFakeAdapter();
    store.set("app:user-a:x", "1");
    store.set("app:user-b:x", "2");
    await adapter.clearForUser("user-a");
    expect(store.has("app:user-a:x")).toBe(false);
    expect(store.has("app:user-b:x")).toBe(true);
  });
});
