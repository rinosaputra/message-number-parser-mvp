# Current Task

## Active phase

- **Phase:** 4 — TanStack Query and Local State Foundation
- **Status:** Groups 1 and 2 executed; Group 3 ready to start
- **Roadmap reference:** [ROADMAP.md](ROADMAP.md) → **Phase 4 — TanStack Query and Local State Foundation**
- **Plan reference:** [`.logs/phase-4-task-groups.md`](phase-4-task-groups.md)

## Latest completed work

- Phase 4 Group 2: Firestore query-key factory `parsingKeys` added at `src/features/parsing-history/lib/parsing-history.keys.ts`; barrel re-exports it from `src/features/parsing-history/index.ts`; 9 focused tests cover the factory contract (root, lists, list, details, detail, UID-collision, throw on empty/null/undefined). All 50 tests pass.
- Phase 4 Group 1: QueryClient wiring confirmed; `@tanstack/react-query-devtools` installed as devDependency; `<ReactQueryDevtools>` mounted inside `import.meta.env.DEV` guard as the last child of `QueryClientProvider`; focused test `src/app/__TESTS__/providers.test.tsx` mocks Firebase auth and renders `<AppProviders>`; production build confirmed to NOT contain the `react-query-devtools` marker string (tree-shaken).
- Phase 3 audit: `.logs/phase-3-audit.md` — all 20 items verified, 39/39 tests pass, no critical or important findings
- Phase 4 task groups: `.logs/phase-4-task-groups.md` — 6 groups, 90 checklist items, exactly one recommended starting group
- Commits: `6d5b779 chore(query): confirm query client wiring and add dev-only devtools`

## Current branch

- `dev` (Group 2 uncommitted)

## Active scope

- **Next action:** execute **Phase 4 — Group 3 — Zustand UI-preferences store with localStorage persistence**. Independent of Groups 1/2/4/5/6 (different store, different persistence target). Zustand is already installed (`^5.0.14`).
- **Group 3 commit message (suggested):** `feat(parser): add zustand ui preferences store with localstorage persistence`
- **Group 3 files likely touched:**
  - `src/features/parser/stores/ui-prefs.store.ts` (new)
  - `src/features/parser/stores/index.ts` (new barrel)
  - `src/features/parser/stores/__TESTS__/ui-prefs.store.test.ts` (new)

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

## Remaining Phase 4 groups (start with Group 3)

- **Group 3:** Zustand UI-preferences store + `localStorage` (`feat(parser): add zustand ui preferences store with localstorage persistence`)
- **Group 4:** IndexedDB draft adapter (`feat(storage): add uid-scoped indexeddb draft adapter using idb-keyval`)
- **Group 5:** User-scoped parser-draft store (`feat(parser): add user-scoped parser draft store with hydration guard`)
- **Group 6:** `Clear Local Draft` action, indicator, logout seam (`feat(parser): add clear local draft action and logout seam for parser state`)

## Required reading before Group 3

1. `AGENTS.md` — operating rules, dependency rule, state ownership rules
2. `CLAUDE.md` — architecture, state-ownership table, commands
3. `ROADMAP.md` — Phase 4 checklist and exit criteria
4. `.logs/phase-4-task-groups.md` — full Group 3 plan (Zustand `persist` middleware; `name: "mnp.uiPrefs.v1"`; `skipHydration: true`; `partialize` returning only `selectedTab`)
5. Existing `src/features/parser/index.ts` barrel pattern to mirror for `src/features/parser/stores/index.ts`

## Reminders

- One logical commit per group.
- Do not push, merge, rebase, or cherry-pick automatically.
- Stop only the verified Node.js PID started by the active task; never `taskkill /f /im node.exe`.
- Update this file (`current-task.md`) and `ROADMAP.md` only after verification passes.
- After committing, append the new commit hash to the **Latest completed work** block above.
