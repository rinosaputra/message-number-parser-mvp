import { get, set, del } from "idb-keyval";

const DB_NAME = "message-number-parser";

// ── helpers ──────────────────────────────────────────────────────────────

/**
 * Derive an IndexedDB key scoped to the given uid.
 *
 * @param key — generic storage key (e.g. `'parser-draft'`)
 * @param uid  — firebase uid
 * @returns `{ idbKey, storageKey }`
 *
 * `idbKey` is the namespaced key used for `idb-keyval` operations.
 * `storageKey` is the `localStorage` / `sessionStorage` key
 * (used only by the optional fallback adapter).
 */
export function scopeIdbKey(key: string, uid: string): string {
  return `${DB_NAME}:${uid}:${key}`;
}

// ── IndexedDB adapter (primary) ──────────────────────────────────────────

export interface DraftAdapter<T = string> {
  get(key: string): Promise<T | null>;
  set(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  clearForUser(uid: string): Promise<void>;
}

export const idbAdapter: DraftAdapter<string> = {
  get: async (key: string) => {
    const raw = await get(key);
    return (raw as string) ?? null;
  },

  set: async (key: string, value: string) => {
    await set(key, value);
  },

  delete: async (key: string) => {
    await del(key);
  },

  clearForUser: async (uid: string) => {
    // idb-keyval doesn't support key-prefix deletion,
    // so we clear by known prefixes.
    const knownKeys = ["parser-draft"];
    for (const k of knownKeys) {
      await del(scopeIdbKey(k, uid));
    }
  },
};

// ── localStorage fallback (unused by default — exported for future use) ─

export const localStorageAdapter: DraftAdapter<string> = {
  get: async (key: string) => {
    const raw = localStorage.getItem(key);
    return raw;
  },

  set: async (key: string, value: string) => {
    localStorage.setItem(key, value);
  },

  delete: async (key: string) => {
    localStorage.removeItem(key);
  },

  clearForUser: async (uid: string) => {
    const knownKeys = ["parser-draft"];
    for (const k of knownKeys) {
      localStorage.removeItem(scopeIdbKey(k, uid));
    }
  },
};
