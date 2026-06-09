// Storage layer barrel.
//
// Re-exports the IndexedDB adapter surface so feature modules can
// import the entire storage layer from `@/lib/storage` without reaching
// into individual files.

export {
  PARSER_DRAFT_KEY,
  scopeIdbKey,
  draftKey,
  idbAdapter,
  parserDraftAdapter,
  localStorageAdapter,
} from "./indexed-db-storage";
export type { DraftAdapter, DraftRecord } from "./indexed-db-storage";
