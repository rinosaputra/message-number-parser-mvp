# Current Task

## Active phase

- **Phase:** 4 — TanStack Query and Local State Foundation
- **Status:** Groups 1, 2, 3, and 4 executed; Groups 5 and 6 pending
- **Roadmap reference:** [ROADMAP.md](ROADMAP.md) → **Phase 4 — TanStack Query and Local State Foundation**
- **Plan reference:** [`.logs/phase-4-task-groups.md`](phase-4-task-groups.md)

## Latest completed work

- Phase 4 Group 4: IndexedDB storage adapter layer completed at `src/lib/storage/indexed-db-storage.ts` — added `draftKey(uid)` (rejects null/undefined/empty), `PARSER_DRAFT_KEY` constant, `DraftRecord` type, and a typed `parserDraftAdapter: DraftAdapter<DraftRecord>` backed by a module-scope `idb-keyval` named store (`mnp-drafts` inside `message-number-parser`). New barrel `src/lib/storage/index.ts` re-exports the surface. `src/features/parser/stores/index.ts` now also re-exports `useParserDraftStore`, `createParserDraftStore`, `serialize`, `deserialize`, the `select*` selectors, and the `ParserDraft` / `ParserDraftStatus` / `ParserDraftStoreOptions` types. 8 new focused tests added (7 `draftKey` + 1 `parserDraftAdapter` surface). All 82 tests pass (5 skipped).
- Phase 4 Group 3: Zustand UI-preferences store with localStorage persistence added at `src/features/parser/stores/ui-prefs.store.ts`; barrel re-export at `src/features/parser/stores/index.ts`; 7 focused tests cover default, tab-set/get, persistence, clear, skipHydration, neverWrite (no sensitive data), and clearStorage. All 74 tests pass.
- Phase 4 Group 2: Firestore query-key factory `parsingKeys` added at `src/features/parsing-history/lib/parsing-history.keys.ts`; barrel re-exports it from `src/features/parsing-history/index.ts`; 9 focused tests cover the factory contract (root, lists, list, details, detail, UID-collision, throw on empty/null/undefined). All 50 tests pass.
- Phase 4 Group 1: QueryClient wiring confirmed; `@tanstack/react-query-devtools` installed as devDependency; `<ReactQueryDevtools>` mounted inside `import.meta.env.DEV` guard as the last child of `QueryClientProvider`; focused test `src/app/__TESTS__/providers.test.tsx` mocks Firebase auth and renders `<AppProviders>`; production build confirmed to NOT contain the `react-query-devtools` marker string (tree-shaken).
- Phase 3 audit: `.logs/phase-3-audit.md` — all 20 items verified, 39/39 tests pass, no critical or important findings
- Phase 4 task groups: `.logs/phase-4-task-groups.md` — 6 groups, 90 checklist items, exactly one recommended starting group
- Commits: `904aeb9 feat(history): add firestore query key factory with uid scoping`, `6d5b779 chore(query): confirm query client wiring and add dev-only devtools`, `ed15ca2 feat(parser): add zustand ui preferences store with localstorage persistence`

## Current branch

- `dev` (Group 4 work in progress; not yet committed — uncommitted: `src/lib/storage/indexed-db-storage.ts` (new exports), `src/lib/storage/index.ts` (new), `src/lib/storage/__TESTS__/indexed-db-storage.test.ts` (8 new tests), `src/features/parser/stores/index.ts` (draft-store re-exports))

## Active scope

- **Next action:** commit **Phase 4 — Group 4** as `feat(storage): add uid-scoped indexeddb draft adapter using idb-keyval` (or similar) after running `audit-task` if requested. Then start Group 5 (parser-draft store hydration hook + `useParserDraftStore` selector wiring + `DraftIndicator`).
- **Group 4 files touched (this resume):**
  - `src/lib/storage/indexed-db-storage.ts` (added `draftKey(uid)`, `PARSER_DRAFT_KEY` const, `DraftRecord` type, `parserDraftAdapter` named-store adapter; existing `idbAdapter` and `localStorageAdapter` retained unchanged)
  - `src/lib/storage/index.ts` (new barrel)
  - `src/lib/storage/__TESTS__/indexed-db-storage.test.ts` (8 new tests: 7 `draftKey` + 1 `parserDraftAdapter` surface shape)
  - `src/features/parser/stores/index.ts` (re-exports the parser-draft store surface)

- **Group 4 alignment decision (recorded):** the shipped `DraftAdapter<T>` + `idbAdapter` shape from commit `e77e7da` was preserved. Group 4 layered `draftKey()` (the single source of truth for the parser-draft idb key) and the named-store `parserDraftAdapter` (the plan's `mnp-drafts` named-store) on top, without re-pointing the existing `parser-draft.store.ts` (which still consumes `idbAdapter` via the same `DraftAdapter<string>` interface). The real-IDB round-trip for `parserDraftAdapter` belongs in Playwright E2E (jsdom lacks `indexedDB`).

## Group 2 checklist (DONE)

- [x] Create `src/features/parsing-history/lib/parsing-history.keys.ts` exporting `parsingKeys` with `all`, `lists`, `list(uid)`, `details`, `detail(uid, id)`.
- [x] `parsingKeys.all` = `["parsingRecords"]` as a `readonly` tuple.
- [x] `parsingKeys.lists` = `["parsingRecords", "list"]` as a `readonly` tuple.
- [x] `parsingKeys.list(uid)` returns `readonly ["parsingRecords", "list", uid]`; rejects `""`/`null`/`undefined` at runtime.
- [x] `parsingKeys.details` = `["parsingRecords", "detail"]` as a `readonly` tuple.
- [x] `parsingKeys.detail(uid, id)` returns `readonly ["parsingRecords", "detail", uid, id]`.
- [x] Export `parsingKeys` from a new `src/features/parsing-history/index.ts` barrel.
- [x] 9 focused unit tests covering all branches.
- [x] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
- [x] `src/features/parser/`, `src/lib/storage/`, `src/app/` are NOT touched.

## Group 2 verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (50 tests, 41 existing + 9 new key factory tests)
- `npm run build`: passed

## Group 2 exit criteria

- [x] `parsingKeys` is the only place the string `"parsingRecords"` appears in `src/features/parsing-history/`.
- [x] `parsingKeys.list` and `parsingKeys.detail` include the UID.
- [x] The factory has no runtime dependency on Firebase, Zustand, IndexedDB, or React.

## Group 1 exit criteria (recap)

- [x] `QueryClient` and `QueryClientProvider` are confirmed wired.
- [x] Devtools is mounted only in `import.meta.env.DEV`.
- [x] No production code path imports Devtools (tree-shaken).
- [x] All existing tests still pass; new provider tests pass.

## Group 3 checklist (DONE)

- [x] Create `src/features/parser/stores/ui-prefs.store.ts` exporting `UiPrefsState` interface with `selectedTab: "table" | "raw-groups" | "json" | "trace"`.
- [x] `setSelectedTab(tab)` action — narrows the type and replaces the value.
- [x] `resetSelectedTab()` action — restores the default `"table"` AND clears the persisted entry (calls `store.persist.clearStorage()` so a fresh page load sees the default, not a remembered value).
- [x] `useUiPrefsStore` hook with `persist` middleware.
- [x] `name: "mnp.uiPrefs.v1"`, `storage: createJSONStorage(() => localStorage)`, `version: 1`, `partialize: (s) => ({ selectedTab: s.selectedTab })`, `skipHydration: true`, defensive `merge` guard for unknown tab values.
- [x] Export `useUiPrefsStore`, `UiPrefsState` from `src/features/parser/stores/index.ts` barrel.
- [x] 7 focused unit tests: default, set, persist, reset, reset-clears, storage-key, never-write-sensitive.
- [x] `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all green.
- [x] `src/features/parser/`, `src/lib/storage/`, `src/app/` not affected by this change beyond the small resetSelectedTab tweak.

## Group 3 verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (74 passed | 5 skipped — 7 new tests on top of the 67 in e77e7da)
- `npm run build`: passed

## Group 3 exit criteria

- [x] `useUiPrefsStore` is the only path that writes `mnp.uiPrefs.v1` to `localStorage`.
- [x] `selectedTab` survives a simulated page refresh (the persist middleware writes the entry; `useUiPrefsStore.setState({ selectedTab: "json" })` followed by reading the entry asserts the round-trip).
- [x] No password, Firebase token, refresh token, Firebase user object, or UID is written to `localStorage` (the `never-write-sensitive` test asserts this against a sample of auth-shaped strings).
- [x] The store exports its actions and the state shape; no React-only types leak out.

## Group 4 checklist (DONE)

- [x] Added `PARSER_DRAFT_KEY` constant and `draftKey(uid)` helper at `src/lib/storage/indexed-db-storage.ts` (rejects null/undefined/empty, returns `message-number-parser:${uid}:parser-draft`).
- [x] Added `DraftRecord` type (`rawInput: string`, `lastResult: ParserResult | null`) exported from the storage module.
- [x] Added `parserDraftAdapter: DraftAdapter<DraftRecord>` backed by a module-scope `idb-keyval` named store (`mnp-drafts` inside the `message-number-parser` database, constructed once via `createStore`).
- [x] Preserved the existing `DraftAdapter<T>` interface, `idbAdapter`, and `localStorageAdapter` so the parser-draft store's existing wiring (which consumes `idbAdapter`) is unchanged.
- [x] New barrel `src/lib/storage/index.ts` re-exports `PARSER_DRAFT_KEY`, `scopeIdbKey`, `draftKey`, `idbAdapter`, `parserDraftAdapter`, `localStorageAdapter`, `DraftAdapter`, and `DraftRecord`.
- [x] `src/features/parser/stores/index.ts` re-exports `useParserDraftStore`, `createParserDraftStore`, `serialize`, `deserialize`, `selectDraft`, `selectRawInput`, `selectResult`, `selectStatus`, `selectUid`, `ParserDraft`, `ParserDraftStatus`, and `ParserDraftStoreOptions`.
- [x] 8 new focused tests in `src/lib/storage/__TESTS__/indexed-db-storage.test.ts`: 7 `draftKey` (shape, matches `scopeIdbKey`, null/undefined/empty rejection, no UID collision, UID placement) + 1 `parserDraftAdapter` surface shape.
- [x] `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all green.
- [x] No password, Firebase token, refresh token, or Firebase user object is ever persisted by the adapter (the existing `clearForUser` key list is `[PARSER_DRAFT_KEY]` — no email or UID is stored as a key by itself).

## Group 4 verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (82 passed | 5 skipped — 8 new tests on top of the 74 in `ed15ca2`)
- `npm run build`: passed (656.48 kB JS / 204.43 kB gzipped; CSS 139.98 kB / 28.04 kB gzipped)

## Group 4 exit criteria

- [x] `src/lib/storage/indexed-db-storage.ts` is the only module that imports `idb-keyval` directly inside `src/lib/storage/`.
- [x] UID scoping happens at the key level (`message-number-parser:${uid}:parser-draft` via `draftKey(uid)`) so consumers cannot accidentally cross accounts.
- [x] `idb-keyval` named-store API is used by `parserDraftAdapter`; the module-level `draftStore` is created once and reused (idempotent under Vite HMR).
- [x] `DraftRecord` is the typed value of the parser-draft adapter; consumers see `lastResult: ParserResult | null` instead of an opaque string blob.

## Remaining Phase 4 groups

- **Group 5:** User-scoped parser-draft store hydration hook — remaining: `useParserDraftHydration` hook, `useParserDraftStore.selectRawInput`, `useParserDraftStore.selectResult`, `useParserDraftStore.selectStatus`, `useParserDraftStore.selectUid`, `useParserDraftStore.selectDraftIndicator` selectors (re-pointing to the typed `DraftRecord` shape), and the `DraftIndicator` UI component.
- **Group 6:** `Clear Local Draft` action + indicator + logout seam — logout seam partially shipped. Remaining: `useClearLocalDraft()` hook, `useParserDraftIndicator` hook, and the actual parser-page UI button.

## Required reading before Group 4

1. `AGENTS.md` — operating rules, dependency rule, state ownership rules
2. `CLAUDE.md` — architecture, state-ownership table, commands
3. `ROADMAP.md` — Phase 4 checklist and exit criteria
4. `.logs/phase-4-task-groups.md` — full Group 4 plan (named-store `mnp-drafts`, prefix `mnp.draft.v1:`)
5. Existing `src/lib/storage/indexed-db-storage.ts` — compare shipped adapter against the plan and decide whether to align the plan or the code
6. `e77e7da` commit — recap of the shipped adapter shape and the `DraftAdapter<T>` interface

## Reminders

- One logical commit per group.
- Do not push, merge, rebase, or cherry-pick automatically.
- Stop only the verified Node.js PID started by the active task; never `taskkill /f /im node.exe`.
- Update this file (`current-task.md`) and `ROADMAP.md` only after verification passes.
- After committing, append the new commit hash to the **Latest completed work** block above.
