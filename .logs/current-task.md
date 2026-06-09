# Current Task

## Active phase

- **Phase:** 4 — TanStack Query and Local State Foundation
- **Status:** Group 1 executed; Group 2 ready to start
- **Roadmap reference:** [ROADMAP.md](ROADMAP.md) → **Phase 4 — TanStack Query and Local State Foundation**
- **Plan reference:** [`.logs/phase-4-task-groups.md`](phase-4-task-groups.md)

## Latest completed work

- Phase 4 Group 1: QueryClient wiring confirmed; `@tanstack/react-query-devtools` installed as devDependency; `<ReactQueryDevtools>` mounted inside `import.meta.env.DEV` guard as the last child of `QueryClientProvider`; focused test `src/app/__TESTS__/providers.test.tsx` mocks Firebase auth and renders `<AppProviders>`; production build confirmed to NOT contain the `react-query-devtools` marker string (tree-shaken).
- Phase 3 audit: `.logs/phase-3-audit.md` — all 20 items verified, 39/39 tests pass, no critical or important findings
- Phase 4 task groups: `.logs/phase-4-task-groups.md` — 6 groups, 90 checklist items, exactly one recommended starting group
- Commits: `6b12487 docs(phase-3): add audit and phase-4 task groups planning`

## Current branch

- `dev` (changes pending — Group 1 uncommitted at session resume time)

## Active scope

- **Next action:** commit Group 1 (`chore(query): confirm query client wiring and add dev-only devtools`), then execute **Phase 4 — Group 2 — Firestore query-key factory** (independent, pure types, can be run in parallel with any non-Group-5/6 group).
- **Group 2 commit message (suggested):** `feat(history): add firestore query key factory with uid scoping`
- **Group 2 files likely touched:**
  - `src/features/parsing-history/lib/parsing-history.keys.ts` (new)
  - `src/features/parsing-history/index.ts` (new barrel)
  - `src/features/parsing-history/lib/__TESTS__/parsing-history.keys.test.ts` (new)

## Group 1 checklist (DONE)

- [x] Read `src/app/providers.tsx` and confirm `QueryClientProvider` wraps `AuthProvider` exactly once.
- [x] Read `src/app/query-client.ts` and confirm `defaultOptions` (`queries.retry: 1`, `queries.refetchOnWindowFocus: false`, `mutations.retry: 0`).
- [x] Decide whether to add `@tanstack/react-query-devtools`:
  - [x] **Yes** — installed `@tanstack/react-query-devtools@5.101.0` as devDependency; rationale documented in commit body.
- [x] In `src/app/providers.tsx`, mount `<ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />` as the last child of `QueryClientProvider`, inside an `import.meta.env.DEV` guard.
- [x] Add a focused test that renders `<AppProviders>` (with a stub Firebase auth) and asserts children render under both dev and prod.
- [x] Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.
- [x] Confirm the production `dist/assets/*.js` chunk does not contain the `react-query-devtools` marker string.

## Group 1 verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (41 tests, 39 existing + 2 new provider tests)
- `npm run build`: passed; `dist/assets/index-*.js` does not bundle Devtools (`grep -c "react-query-devtools" dist/assets/*.js` = 0)

## Group 1 exit criteria

- [x] `QueryClient` and `QueryClientProvider` are confirmed wired.
- [x] Devtools is mounted only in `import.meta.env.DEV`.
- [x] No production code path imports Devtools (tree-shaken).
- [x] All existing tests still pass; new provider tests pass.

## Remaining Phase 4 groups (start with Group 2)

- **Group 2:** Firestore query-key factory (`feat(history): add firestore query key factory with uid scoping`)
- **Group 3:** Zustand UI-preferences store + `localStorage` (`feat(parser): add zustand ui preferences store with localstorage persistence`)
- **Group 4:** IndexedDB draft adapter (`feat(storage): add uid-scoped indexeddb draft adapter using idb-keyval`)
- **Group 5:** User-scoped parser-draft store (`feat(parser): add user-scoped parser draft store with hydration guard`)
- **Group 6:** `Clear Local Draft` action, indicator, logout seam (`feat(parser): add clear local draft action and logout seam for parser state`)

## Required reading before Group 2

1. `AGENTS.md` — operating rules, dependency rule, state ownership rules
2. `CLAUDE.md` — architecture, state-ownership table, commands
3. `ROADMAP.md` — Phase 4 checklist and exit criteria
4. `.logs/phase-4-task-groups.md` — full Group 2 plan (no Firebase, Zustand, IndexedDB dependency; pure types and factory)
5. Existing `src/features/parser/index.ts` barrel pattern to mirror

## Reminders

- One logical commit per group.
- Do not push, merge, rebase, or cherry-pick automatically.
- Stop only the verified Node.js PID started by the active task; never `taskkill /f /im node.exe`.
- Update this file (`current-task.md`) and `ROADMAP.md` only after verification passes.
- After committing, append the new commit hash to the **Latest completed work** block above.
