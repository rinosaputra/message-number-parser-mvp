import { create } from "zustand";

import { idbAdapter, scopeIdbKey, type DraftAdapter } from "@/lib/storage/indexed-db-storage";
import type { ParserResult } from "@/features/parser/types";

// ── state shape ──────────────────────────────────────────────────────────

export type ParserDraft = {
  rawInput: string;
  result: ParserResult | null;
};

export type ParserDraftStatus = "idle" | "hydrating" | "ready" | "cleared";

export type ParserDraftState = {
  uid: string | null;
  status: ParserDraftStatus;
  draft: ParserDraft;
  hydrate: (uid: string) => Promise<void>;
  setRawInput: (rawInput: string) => void;
  setResult: (result: ParserResult | null) => void;
  clearDraft: () => Promise<void>;
  reset: () => void;
};

// ── empty draft ──────────────────────────────────────────────────────────

const EMPTY_DRAFT: ParserDraft = { rawInput: "", result: null };

// ── internal: idb key helper ─────────────────────────────────────────────

const DRAFT_KEY = "parser-draft";

function keyFor(uid: string): string {
  return scopeIdbKey(DRAFT_KEY, uid);
}

export function serialize(draft: ParserDraft): string {
  return JSON.stringify(draft);
}

export function deserialize(raw: string): ParserDraft {
  const parsed: unknown = JSON.parse(raw);
  if (
    typeof parsed === "object" &&
    parsed !== null &&
    "rawInput" in parsed &&
    typeof (parsed as ParserDraft).rawInput === "string"
  ) {
    return parsed as ParserDraft;
  }
  return EMPTY_DRAFT;
}

// ── store factory ────────────────────────────────────────────────────────

export type ParserDraftStoreOptions = {
  adapter?: DraftAdapter<string>;
};

export function createParserDraftStore(options: ParserDraftStoreOptions = {}) {
  const adapter = options.adapter ?? idbAdapter;

  return create<ParserDraftState>((set, get) => ({
    uid: null,
    status: "idle",
    draft: EMPTY_DRAFT,

    hydrate: async (uid: string) => {
      set({ status: "hydrating", uid });

      try {
        const raw = await adapter.get(keyFor(uid));
        const draft = raw ? deserialize(raw) : EMPTY_DRAFT;
        set({ status: "ready", draft });
      } catch {
        set({ status: "ready", draft: EMPTY_DRAFT });
      }
    },

    setRawInput: (rawInput: string) => {
      const { uid, draft } = get();
      const next: ParserDraft = { ...draft, rawInput };
      set({ draft: next });

      if (uid) {
        void adapter.set(keyFor(uid), serialize(next));
      }
    },

    setResult: (result: ParserResult | null) => {
      const { uid, draft } = get();
      const next: ParserDraft = { ...draft, result };
      set({ draft: next });

      if (uid) {
        void adapter.set(keyFor(uid), serialize(next));
      }
    },

    clearDraft: async () => {
      const { uid } = get();

      if (uid) {
        try {
          await adapter.delete(keyFor(uid));
        } catch {
          // best-effort
        }
      }

      set({ draft: EMPTY_DRAFT, status: "cleared" });
    },

    reset: () => {
      set({
        uid: null,
        status: "idle",
        draft: EMPTY_DRAFT,
      });
    },
  }));
}

// ── shared singleton ────────────────────────────────────────────────────

export const useParserDraftStore = createParserDraftStore();

// ── selector helpers ────────────────────────────────────────────────────

export const selectDraft = (s: ParserDraftState): ParserDraft => s.draft;
export const selectRawInput = (s: ParserDraftState): string => s.draft.rawInput;
export const selectResult = (s: ParserDraftState): ParserResult | null => s.draft.result;
export const selectStatus = (s: ParserDraftState): ParserDraftStatus => s.status;
export const selectUid = (s: ParserDraftState): string | null => s.uid;

export const selectDraftIsReady = (s: ParserDraftState): boolean =>
  s.uid !== null && s.status === "ready";
export const selectDraftHasContent = (s: ParserDraftState): boolean =>
  s.draft.rawInput.trim().length > 0 || s.draft.result !== null;
export const selectDraftStatus = (s: ParserDraftState): ParserDraftStatus => s.status;
