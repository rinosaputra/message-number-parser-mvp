import { get, set, del, createStore } from "idb-keyval";

import type { ParserResult } from "@/features/parser/types";

const DB_NAME = "message-number-parser";

/** Named idb-keyval store for parser drafts. */
const DRAFT_STORE_NAME = "mnp-drafts";

/** The single, well-known slot inside the parser-draft store. */
export const PARSER_DRAFT_KEY = "parser-draft";

/** A typed snapshot of the parser's unsaved working state. */
export interface DraftRecord {
  rawInput: string;
  lastResult: ParserResult | null;
}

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

/**
 * Single source of truth for the parser-draft idb key for a given uid.
 *
 * Throws on `null` / `undefined` / `""` — UID scoping must be
 * non-negotiable so accounts never share a draft entry.
 */
export function draftKey(uid: string): string {
  if (uid === null || uid === undefined || uid === "") {
    throw new Error("[storage] draftKey: uid is required");
  }
  return scopeIdbKey(PARSER_DRAFT_KEY, uid);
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
    const knownKeys = [PARSER_DRAFT_KEY];
    for (const k of knownKeys) {
      await del(scopeIdbKey(k, uid));
    }
  },
};

// ── Named-store parser-draft adapter (plan-aligned) ──────────────────────

// Module-scope named store — constructed once, idempotent under Vite HMR.
const draftStore = createStore(DB_NAME, DRAFT_STORE_NAME);

/**
 * Typed, UID-scoped adapter for parser drafts, backed by a dedicated
 * `idb-keyval` named store (`mnp-drafts` inside database
 * `message-number-parser`).
 *
 * Consumers should use this adapter for the parser-draft key path. The
 * `idbAdapter` above remains available for any other IndexedDB usage
 * the app might add later.
 */
export const parserDraftAdapter: DraftAdapter<DraftRecord> = {
  get: async (uid: string) => {
    const raw = await get<DraftRecord | undefined>(draftKey(uid), draftStore);
    return raw ?? null;
  },

  set: async (uid: string, value: DraftRecord) => {
    await set(draftKey(uid), value, draftStore);
  },

  delete: async (uid: string) => {
    await del(draftKey(uid), draftStore);
  },

  clearForUser: async (uid: string) => {
    await del(draftKey(uid), draftStore);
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
    const knownKeys = [PARSER_DRAFT_KEY];
    for (const k of knownKeys) {
      localStorage.removeItem(scopeIdbKey(k, uid));
    }
  },
};
