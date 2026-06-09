# Phase 4 Task Groups

## Phase Goal

Configure the server-state and local-state boundaries. Stand up the `QueryClient` and `QueryClientProvider` (already wired), the Firestore query-key factory, the user-scoped Zustand parser-draft store persisted to IndexedDB via `idb-keyval`, the localStorage-backed UI-preference store, the explicit `Clear Local Draft` action, the draft hydration state, the "Draft saved locally on this browser" indicator, and the empty-textarea flash guard. Phase 4 is pure plumbing — no parser UI surfaces, no Firestore read/write, no saved-record pages. Those arrive in Phase 5 (Parser UI) and Phase 6 (Firestore Parsing History).

## Source Checklist Traceability

| ROADMAP.md requirement                                                      | Task group | Verification                                                                                                         |
| --------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| Add `QueryClient`                                                           | Group 1    | `src/app/query-client.ts` exists with default options; `npm run typecheck` passes                                    |
| Add `QueryClientProvider`                                                   | Group 1    | `src/app/providers.tsx` already wraps `App` in `QueryClientProvider`; verified by file inspection                    |
| Add React Query Devtools in development only                                | Group 1    | Devtools component mounted only when `import.meta.env.DEV`; no production bundle impact (`npm run build` clean)      |
| Create Firestore query-key factory                                          | Group 2    | Factory module exports `parsingKeys` with `all`, `lists`, `list(uid)`, `details`, `detail(uid, id)`; types unit test |
| Add Zustand UI-preference store                                             | Group 3    | `useUiPrefsStore` exported, tests cover set/reset/clear and localStorage round-trip                                  |
| Persist selected tab to `localStorage`                                      | Group 3    | Zustand `persist` middleware writes to `mnp.uiPrefs.v1`; one focused test asserts the round-trip                     |
| Create IndexedDB storage adapter using `idb-keyval`                         | Group 4    | `getDraft(uid)`, `setDraft(uid, value)`, `removeDraft(uid)`; `idb-keyval` store name is `mnp-drafts`; unit tests     |
| Add user-scoped parser-draft store                                          | Group 5    | `useParserDraftStore` exposes `load(uid)`, `setRawInput`, `setLastResult`, `clear()`; in-memory only by default      |
| Persist raw input and latest unsaved result to IndexedDB                    | Group 5    | Zustand `subscribeWithSelector` writes via the Group 4 adapter, scoped by UID; unit tests with mocked adapter        |
| Use Firebase UID in persisted draft key                                     | Group 5    | Key is `draft:<uid>`; `null` UID is rejected by the adapter                                                          |
| Add draft hydration state                                                   | Group 5    | Store exposes `isHydrated: boolean` and `isHydrating: boolean`; `load(uid)` flips them                               |
| Avoid empty textarea flash before hydration                                 | Group 5    | `isHydrated === false` keeps consumers in a loading state; the consumer contract is documented in the store JSDoc    |
| Add explicit `Clear Local Draft` action                                     | Group 6    | `useClearLocalDraft()` hook calls `clear()` on the store AND `removeDraft(uid)` on the adapter; integration test     |
| Add local draft indicator                                                   | Group 6    | Pure selector `selectDraftIndicator(state)` returns `"absent" \| "fresh" \| "saved"`; unit test covers transitions   |
| **Exit criterion** — UI preference survives refresh                         | Group 3    | `localStorage` round-trip test                                                                                       |
| **Exit criterion** — Unsaved parser draft survives refresh                  | Group 5    | Adapter round-trip test with `jsdom` + mocked `idb-keyval`                                                           |
| **Exit criterion** — Draft key is scoped to authenticated UID               | Group 4    | Adapter unit test asserts two UIDs produce two distinct keys and never collide                                       |
| **Exit criterion** — Local draft does not leak between accounts             | Group 5    | Test asserts `load(uidA)` then `load(uidB)` exposes only `uidB`'s draft                                              |
| **Exit criterion** — Logout clears in-memory state and TanStack Query cache | Group 6    | `useClearLocalDraft` is the seam the existing `useLogout` will call; logout-flow test stubs the seam and asserts     |
| **Exit criterion** — Logout does not silently delete IndexedDB draft        | Group 6    | The seam only clears the in-memory state; the adapter test asserts `removeDraft` is NOT called from the logout path  |

All Phase 4 items map into the six groups. No item is deferred to a later phase.

## Relevant Trusted Skills

| Task Group                                                 | Required Skill                                                       | Install If Missing? | Reason                                                                                                                                                                |
| ---------------------------------------------------------- | -------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Group 1 — QueryClient wiring + Devtools                    | none                                                                 | no                  | The existing `QueryClient` + `QueryClientProvider` wiring is already in place. Only the dev-only Devtools mount is added. No allowlisted skill is more authoritative. |
| Group 2 — Firestore query-key factory                      | `obra/superpowers/writing-plans` (planning)                          | no                  | Pure factory function with full type signatures; TDD-friendly without an external overlay. No install during planning.                                                |
| Group 3 — Zustand UI-preferences store + localStorage      | none                                                                 | no                  | Zustand `persist` middleware is the approved stack; no allowlisted skill is more authoritative than `AGENTS.md` state-ownership rules.                                |
| Group 4 — IndexedDB adapter using `idb-keyval`             | none                                                                 | no                  | `idb-keyval` is the approved storage. Adapter is a thin typed wrapper. No allowlisted skill is required.                                                              |
| Group 5 — User-scoped parser-draft store                   | `obra/superpowers/test-driven-development` (optional, planning only) | no                  | Hydration guard and UID-scoping are subtle; the TDD skill would help frame tests, but is not installed. Methodology overlay, not a parser-specific tool.              |
| Group 6 — Clear Local Draft action + local draft indicator | none                                                                 | no                  | Hooks and selectors; pure functions, no external skill more authoritative than the AGENTS.md boundaries.                                                              |

The Phase 4 plan does not require any new external skill install during planning. If the user explicitly requests execution of Group 5 and wants TDD coaching, the allowlisted `obra/superpowers/test-driven-development` is the only candidate. Install only on explicit request.

## Current Repository State

- Branch: `dev`, working tree clean apart from the untracked `.logs/phase-3-audit.md` (just-written audit).
- Head: `3445316 docs(skills): persist planning audit and resume workflow`.
- Phase 0 / 1 / 1.5 / 1.6 / 2 / 2.5 / 2.6 / 2.7 / 3 are completed and verified.
- `src/app/query-client.ts` already exports a `QueryClient` with `retry: 1`, `refetchOnWindowFocus: false`, and `mutations.retry: 0`.
- `src/app/providers.tsx` already wires `QueryClientProvider` around `AuthProvider`.
- `src/app/router.tsx` already declares `/parsing/new`, `/history`, `/history/:parsingId` as protected placeholders — those route placeholders stay unchanged in Phase 4 (no UI surfaces in this phase).
- `src/features/parser/types/`, `constants/`, `lib/`, `__TESTS__/`, and the barrel `index.ts` are all in place from Phase 3.
- `src/features/parser/stores/` and `src/features/parser/components/` are empty — both reserved for Phase 4 (stores) and Phase 5 (components).
- `src/lib/storage/` is empty — reserved for Phase 4.
- `src/features/parsing-history/` is empty — reserved for Phase 6.
- Existing `useLogout` (`src/features/auth/hooks/use-logout.ts`) already calls `queryClient.clear()` and contains a comment marking the parser-state cleanup as a Phase 4 integration requirement. Group 6 closes that loop.
- Auth state: single app-level `onAuthStateChanged` subscription in `src/features/auth/providers/auth-provider.tsx`. `useAuth()` exposes `{ user, isLoading, isAuthenticated, error }` (no `error` is currently set — Phase 4 does not change this).
- Existing scripts cover `test`, `typecheck`, `lint`, `format`, `build` — no new script wiring is required.
- `vitest.config.ts` already uses `jsdom` + `./src/test/setup.ts` and includes `src/**/*.{test,spec}.{ts,tsx}`. Group 4's `idb-keyval` tests will mock the `idb-keyval` module via `vi.mock` — no additional setup file change is needed in Phase 4.
- `@tanstack/react-query-devtools` is NOT yet installed. Group 1 may add it as a **devDependency only** (used for development DX) and explain the purpose/advantages/disadvantages/impact/alternatives/recommendation per `AGENTS.md` dependency rule. If the user prefers, Group 1 can be split or simplified to skip Devtools entirely.

---

# Task Groups

## Group 1 — QueryClient wiring confirmation + dev-only Devtools

### Purpose

Confirm the existing `QueryClient` and `QueryClientProvider` wiring matches the Phase 4 checklist, and (optionally) add TanStack Query Devtools in development only so the future Phase 6 query hooks are observable locally. Devtools must be tree-shaken from production builds.

### Depends On

- Nothing (the `QueryClient` and `QueryClientProvider` are already in place; Group 1 only adds the dev-only DX layer and re-confirms the contract).

### Files Likely Touched

- `src/app/providers.tsx` _(modify — mount Devtools under `import.meta.env.DEV` guard)_
- `package.json` _(modify — add `@tanstack/react-query-devtools` as devDependency)_
- `package-lock.json` _(modify — install)_
- `src/app/__TESTS__/providers.test.tsx` _(new — render `<AppProviders>` with a stub `AuthProvider` and assert Devtools is in the tree under dev)_

### Checklist

- [ ] Read the current `src/app/providers.tsx` and confirm `QueryClientProvider` wraps `AuthProvider` exactly once.
- [ ] Read the current `src/app/query-client.ts` and confirm `defaultOptions` set `queries.retry: 1`, `queries.refetchOnWindowFocus: false`, `mutations.retry: 0`. (No change expected — confirm and document.)
- [ ] Decide whether to add `@tanstack/react-query-devtools`:
  - [ ] If **yes**: add a one-paragraph purpose/advantages/disadvantages/impact/alternatives/recommendation note in the commit body per the `AGENTS.md` dependency rule, then `npm install --save-dev @tanstack/react-query-devtools` and refresh `package-lock.json`.
  - [ ] If **no**: skip the install and document the decision in the commit body.
- [ ] In `src/app/providers.tsx`, mount `<ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />` as the last child of `QueryClientProvider`, **inside** an `import.meta.env.DEV` guard. Use the package's React 19-compatible entry point.
- [ ] Add a focused test that renders `<AppProviders>` (with a stub `AuthProvider`/Firebase mock) under `import.meta.env.DEV = true` and asserts Devtools is in the tree. The same render under `import.meta.env.DEV = false` must not include Devtools markup.
- [ ] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
- [ ] Confirm the production `dist/assets/*.js` chunk does not contain the string `react-query-devtools` (or whatever marker the bundler emits) — confirms the dev guard tree-shakes correctly.

### Verification

- [ ] `npm run lint` — passes
- [ ] `npm run typecheck` — passes
- [ ] `npm run test` — passes (existing 39 + new provider tests)
- [ ] `npm run build` — passes; `dist/assets/index-*.js` does not bundle Devtools
- [ ] `npm run format:check` — passes

### Exit Criteria

- [ ] `QueryClient` and `QueryClientProvider` are confirmed wired (or explicitly re-wired if any deviation is found).
- [ ] Devtools is mounted only in `import.meta.env.DEV` (or the "skip Devtools" decision is documented in the commit body).
- [ ] No production code path imports Devtools.
- [ ] All existing tests still pass; new provider test passes.

### Suggested Commit

`chore(query): confirm query client wiring and add dev-only devtools`

---

## Group 2 — Firestore query-key factory

### Purpose

Provide a single source of truth for TanStack Query keys used by the future `parsingRecords` queries. Scoping by `userId` from the start prevents cross-account cache leakage and gives `queryClient.clear()` (called on logout) a stable target.

### Depends On

- Nothing. The factory is pure data; no Firebase, Zustand, or IndexedDB dependency.

### Files Likely Touched

- `src/features/parsing-history/lib/parsing-history.keys.ts` _(new)_
- `src/features/parsing-history/index.ts` _(new — barrel re-export of the key factory; UI surfaces land in Phase 6)_
- `src/features/parsing-history/lib/__TESTS__/parsing-history.keys.test.ts` _(new)_

### Checklist

- [ ] Create `src/features/parsing-history/lib/parsing-history.keys.ts` exporting:
  - [ ] `parsingKeys` — root object with `all`, `lists`, `list(uid)`, `details`, `detail(uid, id)`.
  - [ ] `parsingKeys.all` = `["parsingRecords"]` as a `readonly` tuple.
  - [ ] `parsingKeys.lists` = `["parsingRecords", "list"]` as a `readonly` tuple.
  - [ ] `parsingKeys.list(uid)` returns `readonly ["parsingRecords", "list", uid]` (accepts `string`; rejects `null`/`undefined` at runtime with a thrown `Error`).
  - [ ] `parsingKeys.details` = `["parsingRecords", "detail"]` as a `readonly` tuple.
  - [ ] `parsingKeys.detail(uid, id)` returns `readonly ["parsingRecords", "detail", uid, id]`.
- [ ] Export `parsingKeys` from a new `src/features/parsing-history/index.ts` barrel.
- [ ] Write a unit test in `parsing-history.keys.test.ts` that asserts:
  - [ ] `parsingKeys.all` is a frozen tuple of length 1.
  - [ ] `parsingKeys.list("uid-123")` includes the UID as the last element.
  - [ ] `parsingKeys.detail("uid", "id")` includes both UID and ID in order.
  - [ ] `parsingKeys.list("")` throws.
  - [ ] `parsingKeys.list(null as unknown as string)` throws.
  - [ ] Two distinct UIDs produce two distinct keys (no collision).
- [ ] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`.
- [ ] Confirm `src/features/parser/`, `src/lib/storage/`, and `src/app/` are NOT touched in this group.

### Verification

- [ ] `npm run lint` — passes
- [ ] `npm run typecheck` — passes
- [ ] `npm run test` — passes (existing 39 + new key factory tests)
- [ ] `npm run build` — passes
- [ ] `npm run format:check` — passes

### Exit Criteria

- [ ] `parsingKeys` is the only place the string `"parsingRecords"` appears in `src/features/parsing-history/`.
- [ ] `parsingKeys.list` and `parsingKeys.detail` include the UID, supporting logout-time `queryClient.removeQueries({ queryKey: parsingKeys.lists })` invalidation.
- [ ] The factory has no runtime dependency on Firebase, Zustand, IndexedDB, or React.

### Suggested Commit

`feat(history): add firestore query key factory with uid scoping`

---

## Group 3 — Zustand UI-preferences store with localStorage persistence

### Purpose

Provide a tiny Zustand store for small non-sensitive UI preferences (starting with the selected parser-result tab) persisted to `localStorage` via the `persist` middleware. This is the dedicated store for items that are not Firestore data and not parser drafts.

### Depends On

- Nothing. `zustand` is already installed (`^5.0.14`).

### Files Likely Touched

- `src/features/parser/stores/ui-prefs.store.ts` _(new)_
- `src/features/parser/stores/index.ts` _(new — barrel; will also re-export the draft store once Group 5 lands)_
- `src/features/parser/stores/__TESTS__/ui-prefs.store.test.ts` _(new)_

### Checklist

- [ ] Create `src/features/parser/stores/ui-prefs.store.ts` exporting:
  - [ ] `UiPrefsState` interface with `selectedTab: "table" | "raw-groups" | "json" | "trace"`.
  - [ ] `setSelectedTab(tab)` action — narrows the type and replaces the value.
  - [ ] `resetSelectedTab()` action — restores the default `"table"`.
  - [ ] A `useUiPrefsStore` hook with `persist` middleware.
- [ ] Configure the `persist` middleware:
  - [ ] `name: "mnp.uiPrefs.v1"`.
  - [ ] `storage: createJSONStorage(() => localStorage)`.
  - [ ] `version: 1`, `partialize` returning only `selectedTab`.
  - [ ] `skipHydration: true` (so the future Group 5 hydration orchestration can drive rehydration deterministically).
- [ ] Export `useUiPrefsStore`, `UiPrefsState` from a new `src/features/parser/stores/index.ts` barrel.
- [ ] Add a focused unit test (`ui-prefs.store.test.ts`) using `jsdom`:
  - [ ] Default `selectedTab` is `"table"`.
  - [ ] `setSelectedTab("json")` updates state and persists to `localStorage["mnp.uiPrefs.v1"]`.
  - [ ] Recreating the store (simulating refresh) restores the persisted value.
  - [ ] `resetSelectedTab()` returns to `"table"` and removes the persisted entry.
  - [ ] `persist` storage key never includes a UID, auth token, password, or Firebase user object.
- [ ] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`.

### Verification

- [ ] `npm run lint` — passes
- [ ] `npm run typecheck` — passes
- [ ] `npm run test` — passes (existing 39 + new UI-prefs tests)
- [ ] `npm run build` — passes
- [ ] `npm run format:check` — passes

### Exit Criteria

- [ ] `useUiPrefsStore` is the only path that writes `mnp.uiPrefs.v1` to `localStorage`.
- [ ] `selectedTab` survives a simulated page refresh.
- [ ] No password, Firebase token, refresh token, Firebase user object, or UID is written to `localStorage` by this store.
- [ ] The store exports its actions and the state shape; no React-only types leak out.

### Suggested Commit

`feat(parser): add zustand ui preferences store with localstorage persistence`

---

## Group 4 — IndexedDB storage adapter using `idb-keyval`

### Purpose

Provide a typed, user-scoped wrapper around `idb-keyval` for the future parser-draft store. Centralizing key construction here prevents UID leakage into consumer components and makes it trivial to mock in tests.

### Depends On

- Nothing. `idb-keyval` is already installed (`^6.2.5`).

### Files Likely Touched

- `src/lib/storage/indexed-db-storage.ts` _(new)_
- `src/lib/storage/index.ts` _(new — barrel)_
- `src/lib/storage/__TESTS__/indexed-db-storage.test.ts` _(new — uses `vi.mock("idb-keyval")`)_

### Checklist

- [ ] Create `src/lib/storage/indexed-db-storage.ts` exporting:
  - [ ] `DraftRecord` type with `rawInput: string` and `lastResult: ParserResult | null` (import from `@/features/parser`).
  - [ ] `draftKey(uid: string): string` — returns `mnp.draft.v1:${uid}`; throws on `null`/`undefined`/`""` UID.
  - [ ] `getDraft(uid: string): Promise<DraftRecord | null>` — uses `idb-keyval`'s named store `mnp-drafts`; returns `null` when no entry.
  - [ ] `setDraft(uid: string, value: DraftRecord): Promise<void>` — calls `set(key, value, createStore("mnp-drafts", "mnp-drafts"))` (idb-keyval's named-store factory).
  - [ ] `removeDraft(uid: string): Promise<void>` — calls `del(key, store)`.
  - [ ] `hasDraft(uid: string): Promise<boolean>` — convenience for the future indicator.
- [ ] Use the **named-store pattern** (`createStore(...)`) so all draft entries share one `idb-keyval` store named `mnp-drafts` — this keeps drafts isolated from any future IndexedDB usage (e.g. settings cache) and simplifies mocking.
- [ ] Define the store at module scope so it is constructed once per process (idempotent under Vite HMR).
- [ ] Export the adapter and `DraftRecord` from a new `src/lib/storage/index.ts` barrel.
- [ ] Add a focused unit test (`indexed-db-storage.test.ts`) that mocks `idb-keyval` via `vi.mock`:
  - [ ] `getDraft("uid-1")` returns the stored value when present.
  - [ ] `getDraft("uid-1")` returns `null` when no value is stored.
  - [ ] `setDraft("uid-1", { rawInput: "H1=...", lastResult: null })` writes the value.
  - [ ] `removeDraft("uid-1")` deletes the value.
  - [ ] `draftKey` rejects `null`, `undefined`, and `""`.
  - [ ] `draftKey("uid-a")` and `draftKey("uid-b")` produce two distinct keys (no collision).
  - [ ] The string `mnp.draft.v1:` is the only key prefix used (no leak of email or UID elsewhere).
- [ ] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`.

### Verification

- [ ] `npm run lint` — passes
- [ ] `npm run typecheck` — passes
- [ ] `npm run test` — passes (existing 39 + new adapter tests)
- [ ] `npm run build` — passes
- [ ] `npm run format:check` — passes

### Exit Criteria

- [ ] The adapter is the only module that imports `idb-keyval` directly inside `src/lib/storage/`.
- [ ] UID scoping happens at the key level (`mnp.draft.v1:${uid}`) so consumers cannot accidentally cross accounts.
- [ ] `idb-keyval` is used through the named-store API; the module-level store is created once and reused.
- [ ] No password, Firebase token, or refresh token is ever persisted by this adapter.

### Suggested Commit

`feat(storage): add uid-scoped indexeddb draft adapter using idb-keyval`

---

## Group 5 — User-scoped parser-draft store with hydration guard

### Purpose

Build the Zustand parser-draft store. It holds the unsaved raw input and the latest unsaved parse result in memory, hydrates from IndexedDB on demand via the Group 4 adapter, exposes a hydration state so the parser UI can avoid flashing an empty textarea, and scopes the entire state to the active Firebase UID so a second account never sees the first account's draft.

### Depends On

- Group 4 (the IndexedDB adapter).
- Group 3 (the `index.ts` barrel pattern; the draft store re-exports alongside `useUiPrefsStore`).

### Files Likely Touched

- `src/features/parser/stores/parser-draft.store.ts` _(new)_
- `src/features/parser/stores/index.ts` _(modify — re-export the draft store)_
- `src/features/parser/stores/__TESTS__/parser-draft.store.test.ts` _(new — uses `vi.mock` of the IndexedDB adapter)_

### Checklist

- [ ] Create `src/features/parser/stores/parser-draft.store.ts` exporting:
  - [ ] `ParserDraftState` interface with:
    - `rawInput: string`
    - `lastResult: ParserResult | null`
    - `activeUid: string | null`
    - `isHydrating: boolean`
    - `isHydrated: boolean`
  - [ ] `setRawInput(value: string)` action — updates `rawInput`, leaves `lastResult` alone, persists to IndexedDB if `activeUid` is set.
  - [ ] `setLastResult(result: ParserResult | null)` action — updates `lastResult`, persists to IndexedDB if `activeUid` is set.
  - [ ] `load(uid: string)` action:
    - [ ] If `activeUid === uid` and `isHydrated` is already true, no-op.
    - [ ] Otherwise, set `isHydrating: true`, call `getDraft(uid)`, populate `rawInput` / `lastResult`, set `activeUid: uid`, then `isHydrating: false` and `isHydrated: true`.
    - [ ] If `uid` changes (different user logs in), first call `removeDraft(previousUid)` only when the **explicit** clear action runs — `load` itself MUST NOT delete the previous draft (see Group 6's "do not silently delete on logout" rule).
  - [ ] `clear()` action — resets `rawInput` to `""` and `lastResult` to `null` in memory **only**; persistence is handled by the `useClearLocalDraft` hook (Group 6), not by `clear()`. Document this clearly in the JSDoc.
  - [ ] `reset()` action — sets `isHydrated: false`, `isHydrating: false`, `activeUid: null` (used by the future logout path before the user re-authenticates; persistence is again handled by Group 6).
- [ ] Re-export `useParserDraftStore` and `ParserDraftState` from `src/features/parser/stores/index.ts`.
- [ ] Add a JSDoc consumer contract on the store that states:
  - [ ] The `Parser UI` MUST render a loading state when `isHydrated === false` (no flash of an empty textarea).
  - [ ] The UI MUST call `load(uid)` exactly once per authenticated session, in a top-level effect guarded by `isAuthenticated` and `isHydrated === false`.
- [ ] Add a focused unit test (`parser-draft.store.test.ts`) with the adapter mocked:
  - [ ] Default state is `{ rawInput: "", lastResult: null, activeUid: null, isHydrating: false, isHydrated: false }`.
  - [ ] `load("uid-a")` populates `rawInput` / `lastResult` from the adapter and sets `isHydrated: true`.
  - [ ] Calling `load("uid-a")` twice is a no-op the second time.
  - [ ] Calling `load("uid-b")` after `load("uid-a")` exposes only `uid-b`'s draft.
  - [ ] `setRawInput` after `load` writes through the adapter.
  - [ ] `setRawInput` BEFORE `load` is in-memory only; the adapter is not called.
  - [ ] `clear()` resets in-memory state but does NOT call the adapter's `removeDraft` (the persistence-layer deletion is the Group 6 hook's job).
- [ ] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`.

### Verification

- [ ] `npm run lint` — passes
- [ ] `npm run typecheck` — passes
- [ ] `npm run test` — passes (existing 39 + new draft-store tests)
- [ ] `npm run build` — passes
- [ ] `npm run format:check` — passes

### Exit Criteria

- [ ] `useParserDraftStore` is the only writer of the `rawInput` and `lastResult` fields; UI components import actions, not direct state.
- [ ] Drafts are UID-scoped; switching UIDs does not leak the prior user's draft.
- [ ] The hydration state machine is documented in JSDoc and exercised by tests covering: never-hydrated, in-progress, hydrated, switch-user, in-memory-only-before-hydrate.
- [ ] No password, Firebase token, refresh token, or Firebase user object is stored in the store.

### Suggested Commit

`feat(parser): add user-scoped parser draft store with hydration guard`

---

## Group 6 — `Clear Local Draft` action, local-draft indicator, and logout seam

### Purpose

Expose the explicit user action for clearing the local draft, surface a derived "draft state" indicator (`"absent" | "fresh" | "saved"`) for the future "Draft saved locally on this browser" UI, and wire the parser-state cleanup seam that the existing `useLogout` hook already comments on. The seam must clear **in-memory** state on logout but MUST NOT silently delete the IndexedDB draft.

### Depends On

- Group 5 (the draft store and its `clear()` / `reset()` actions).
- Group 4 (the adapter's `removeDraft`).

### Files Likely Touched

- `src/features/parser/stores/parser-draft.indicators.ts` _(new — pure selectors)_
- `src/features/parser/hooks/use-clear-local-draft.ts` _(new)_
- `src/features/parser/hooks/use-parser-draft-hydration.ts` _(new — convenience hook the future parser UI will use)_
- `src/features/parser/hooks/use-parser-draft-indicator.ts` _(new)_
- `src/features/parser/hooks/index.ts` _(new — barrel)_
- `src/features/parser/stores/__TESTS__/parser-draft.indicators.test.ts` _(new)_
- `src/features/parser/hooks/__TESTS__/use-clear-local-draft.test.ts` _(new)_
- `src/features/parser/hooks/__TESTS__/use-parser-draft-hydration.test.ts` _(new)_
- `src/features/auth/hooks/use-logout.ts` _(modify — replace the comment-only Phase 4 placeholder with a real call to the new in-memory reset path)_

### Checklist

- [ ] Create `src/features/parser/stores/parser-draft.indicators.ts` exporting:
  - [ ] `DraftIndicator = "absent" | "fresh" | "saved"`.
  - [ ] `selectDraftIndicator(state: ParserDraftState): DraftIndicator`:
    - [ ] `"absent"` when `isHydrated && rawInput === "" && lastResult === null`.
    - [ ] `"fresh"` when `isHydrated && (rawInput !== "" || lastResult !== null)` AND the store has unsaved-in-memory mutations (e.g. `lastSavedAt` differs from `lastMutatedAt`).
    - [ ] `"saved"` when `isHydrated` and the in-memory and persisted snapshots are equal.
  - [ ] Track mutation timestamps by extending the draft store to record `lastMutatedAt: number | null` and `lastSavedAt: number | null` (extend the existing types in this group, with tests).
- [ ] Create `src/features/parser/hooks/use-clear-local-draft.ts` exporting a hook that:
  - [ ] Reads `activeUid` from the store.
  - [ ] Returns a `clearLocalDraft: () => Promise<void>` callback.
  - [ ] The callback calls `useParserDraftStore.getState().clear()` AND, only if `activeUid` is non-null, `await removeDraft(activeUid)`.
  - [ ] Handles the case `activeUid === null` (no-op, returns `Promise.resolve()`).
- [ ] Create `src/features/parser/hooks/use-parser-draft-hydration.ts` exporting a hook that:
  - [ ] Reads `user?.uid` from `useAuth()` and `isHydrated` / `isHydrating` / `activeUid` from the draft store.
  - [ ] On mount, calls `load(uid)` exactly once per `(uid, isHydrated === false)` transition. Uses `useEffect` with a stable effect guard.
  - [ ] Returns `{ isHydrating, isHydrated, activeUid }` so the future UI can render a loading state.
- [ ] Create `src/features/parser/hooks/use-parser-draft-indicator.ts` exporting a hook that returns the current `DraftIndicator` derived from the store.
- [ ] Re-export all new hooks from `src/features/parser/hooks/index.ts`.
- [ ] Modify `src/features/auth/hooks/use-logout.ts` to call the in-memory reset path:
  - [ ] Import `useParserDraftStore` from `@/features/parser`.
  - [ ] After `queryClient.clear()`, call `useParserDraftStore.getState().reset()` (in-memory only — no `removeDraft`).
  - [ ] Update the existing comment to "Phase 4 integration requirement" → "in-memory parser state cleared via reset() (IndexedDB draft preserved by design)".
- [ ] Add focused tests:
  - [ ] `parser-draft.indicators.test.ts`:
    - [ ] Returns `"absent"` for default state.
    - [ ] Returns `"fresh"` after `setRawInput("H1=")` while no IndexedDB write has occurred.
    - [ ] Returns `"saved"` after `setRawInput("H1=")` followed by the adapter write through (mock the adapter to call the `lastSavedAt` recorder).
  - [ ] `use-clear-local-draft.test.ts`:
    - [ ] Calls `clear()` on the store.
    - [ ] Calls `removeDraft(activeUid)` exactly once.
    - [ ] Skips the adapter call when `activeUid` is null.
  - [ ] `use-parser-draft-hydration.test.ts`:
    - [ ] On mount with `user = { uid: "u1" }`, calls `load("u1")` exactly once.
    - [ ] Does NOT call `load` again if `isHydrated` is already true.
    - [ ] On `user` change from `u1` to `u2`, calls `load("u2")` exactly once.
- [ ] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`.

### Verification

- [ ] `npm run lint` — passes
- [ ] `npm run typecheck` — passes
- [ ] `npm run test` — passes (existing 39 + new indicator/hook/logout tests)
- [ ] `npm run build` — passes
- [ ] `npm run format:check` — passes
- [ ] `grep -R "removeDraft" src/features/auth/ src/features/parser/hooks/` — `useLogout` does NOT import or call `removeDraft`. Only `useClearLocalDraft` does. (Confirms the "logout does not silently delete IndexedDB draft" rule.)

### Exit Criteria

- [ ] `useClearLocalDraft` is the only path that calls `removeDraft(uid)`.
- [ ] The logout flow (`useLogout`) clears the in-memory draft store and TanStack Query cache but never touches IndexedDB.
- [ ] `DraftIndicator` is a pure selector; consumers can render "Draft saved locally on this browser" by checking `=== "saved"`.
- [ ] The hydration hook is idempotent and safe under React StrictMode's double-invoke in development.

### Suggested Commit

`feat(parser): add clear local draft action and logout seam for parser state`

---

# Parallelization Notes

## Safe parallel read-only work

- Auditing `src/features/parser/lib/parse-number-message.ts` and `src/features/auth/lib/auth-actions.ts` (independent read-only inspection of the two pillars the new stores sit on top of) — useful for confirming the parser's `ParserResult` shape matches `DraftRecord.lastResult` (it does; Group 5 includes this).
- Auditing `src/features/auth/hooks/use-logout.ts` against the `AGENTS.md` logout boundary to confirm `queryClient.clear()` is the only auth-side concern Phase 4 inherits (confirmed in the repository state).
- Reviewing `idb-keyval`'s named-store API to choose the key prefix and store name (already decided in Group 4: `mnp-draft.v1:${uid}` and store name `mnp-drafts`).

## Must remain sequential

- Group 1 → independent of Groups 2–6. (Can run first or last; recommended first because it is the smallest and locks in dev-only Devtools expectations.)
- Group 2 → independent of Groups 1, 3, 4, 5, 6. (Pure types and a factory; can run in parallel with any other group.)
- Group 3 → independent of Groups 1, 2, 4, 5, 6. (Different store, different persistence target.)
- Group 4 → must land BEFORE Group 5 (the draft store imports the adapter).
- Group 5 → must land BEFORE Group 6 (the hooks import the store and the indicator).
- Group 6 → must land LAST; it modifies `useLogout`, which the user-facing UX depends on.

If the user wants to execute these in parallel, the maximum safe fan-out is three agents: (a) Group 1, (b) Group 2 + Group 3 (two unrelated pure modules), (c) Group 4 → Group 5 → Group 6 sequential chain. None of the agents in the chain should be merged until the chain is fully green.

## Recommended Starting Group

Start with **Group 1 — QueryClient wiring confirmation + dev-only Devtools**. It is the smallest first group (~15 minutes of work, one new devDependency, one new test), and it locks in the `QueryClient` contract that the future `parsingRecords` hooks in Phase 6 will rely on. It also surfaces the dependency-rule decision (Devtools yes/no) before later groups accumulate more dependencies.
