# Current Task

## Active phase

- **Phase:** 6 — Firestore Parsing History (Groups 1–5 complete and verified).
- **Status:** Group 1 (parsing-records repository), Group 2 (TanStack Query hooks), Group 3 (Save Result card on `NewParsingPage`), Group 4 (History list page at `/history`), and Group 5 (History detail page at `/history/:parsingId`) shipped. Phase 6 is feature-complete pending the phase audit and a final commit.
- **Roadmap reference:** [ROADMAP.md](../ROADMAP.md) → **Phase 6 — Firestore Parsing History**
- **Plan reference:** [`.logs/phase-6-task-groups.md`](phase-6-task-groups.md)
- **Audit reference:** Phase 6 audit pending (use `/audit-phase 6` after the Group 5 commit)

## Latest completed work

- **Phase 6 Group 5 — History detail page at `/history/:parsingId` (verification in this resume, not yet committed).**
  - `src/features/parsing-history/components/parsing-detail-view.tsx` — read-only view of a persisted `ParsingRecord`: header (title, code, createdAt + updatedAt via `date-fns` `format`), rawInput card (full text in a `<pre>`), `<ParserResultView result={rehydrated} />` reusing Phase 5's 4-tab component, and a destructive `<DeleteParsingRecordDialog />` action card. Rehydrates a `ParserResult` from the stored fields (code, rawGroups, aggregatedRows, trace, summary, warnings) and re-inflates the synthetic `alphabetic-item` validation error when `warnings > 0` so `ValidationAlert` can display it.
  - `src/features/parsing-history/components/delete-parsing-record-dialog.tsx` — `AlertDialog` confirm: trigger "Delete this record" outline button → title "Delete this record?" → body "This permanently removes the saved parsing and its result. This action cannot be undone." → Cancel / "Delete" destructive action. Disabled while the parent mutation is pending.
  - `src/features/parsing-history/hooks/use-delete-parsing-record-with-redirect.ts` — wraps `useDeleteParsingRecord(uid)`, additionally navigates to `/history` on success. Re-uses the underlying mutation's pending state and `onSuccess` cache invalidation.
  - `src/pages/parsing-detail-page.tsx` — page composition: reads `uid` from `useAuth()` + `parsingId` from `useParams()`, calls `useParsingHistoryDetail(uid, parsingId)`, renders a header (h1 "Saved parsing" + back link to `/history`) and a state machine (auth-not-ready → loading → error → not-found "Record not found" / "The saved parsing may have been deleted, never existed, or belong to a different account." with a "Back to history" link → populated `ParsingDetailView`).
  - `src/app/router.tsx` — swaps the remaining `parsingDetailPlaceholder` at `/history/:parsingId` for `<ParsingDetailPage />`.
  - `src/features/parsing-history/index.ts` — re-exports `ParsingDetailView`, `DeleteParsingRecordDialog`, `useDeleteParsingRecordWithRedirect`.
  - `src/pages/__TESTS__/parsing-detail-page.test.tsx` — 5 smoke tests: not-found renders the empty state with a "Back to history" link to `/history`; loading renders `<LoadingState>`; error renders the destructive alert with the query error message; populated renders the title/code/timestamps and the read-only result; clicking "Delete" inside the dialog calls the delete mutation, navigates to `/history`, and the underlying `useDeleteParsingRecord` `mutate` is invoked once.
- **Phase 6 Group 4 — History list page at `/history` (verification in this resume, not yet committed).**
  - `src/features/parsing-history/lib/format-parsing-summary.ts` — pure helper turning a summary projection into `Code H1 · 12 rows · 13 groups · 93 items · 395 total` (singular forms when count === 1). 4 focused tests cover standard, zero, single-count, and warnings-field cases.
  - `src/features/parsing-history/components/history-list-item.tsx` — single card per record: title, createdAt via `format(record.createdAt.toDate(), "yyyy-MM-dd HH:mm")`, summary line; whole card is a `<Link to="/history/:id">`.
  - `src/features/parsing-history/components/history-empty-state.tsx` — `Empty` + "No saved parsings yet" + `<Link to="/parsing/new">` CTA.
  - `src/features/parsing-history/components/history-error-state.tsx` — destructive `Alert` with the query's error message.
  - `src/features/parsing-history/components/history-loading-state.tsx` — thin wrapper around the shared `LoadingState` with a focused label.
  - `src/pages/history-page.tsx` — page composition: header (h1 + "New parsing" link) + state machine (auth-not-ready → loading → error → empty → populated). Reads `uid` from `useAuth()`, calls `useParsingHistoryList(uid)`, renders a `<ul data-testid="history-list">` of `HistoryListItem` cards.
  - `src/app/router.tsx` — swaps `historyPlaceholder` at `/history` for `<HistoryPage />`; detail route remains the placeholder for Group 5.
  - `src/pages/dashboard-page.tsx` — enables the "View History" link (no more `disabled`/`aria-disabled`) and updates the card description to "Review your saved parsings."
  - `src/features/parsing-history/index.ts` — re-exports `formatParsingSummary`, `HistoryEmptyState`, `HistoryErrorState`, `HistoryListItem`, `HistoryLoadingState`.
  - `src/pages/__TESTS__/history-page.test.tsx` — 4 smoke tests (Vitest + Testing Library): empty state + create-link href, populated list (titles + href), error state, loading state.
- **Phase 6 Group 3 — Save Result card on `NewParsingPage` (verification in this resume, not yet committed).**
  - `src/features/parsing-history/hooks/use-default-parsing-title.ts` — pure helper returning `${code} — yyyy-MM-dd HH:mm` via `date-fns` `format`; returns `""` for empty/whitespace code so the input placeholder is visible. 4 focused tests.
  - `src/features/parsing-history/components/save-parsing-card.tsx` — Card with title Input + Save button + error/success Alerts; reads `result` + `rawInput` from `useParserDraftStore`; calls `useSaveParsingRecord(uid).mutate`; Save button disabled while no result / blank title / no uid / `isPending`; success alert shows link to `/history/:id`; reset on code change via `key={code}`.
  - `src/pages/new-parsing-page.tsx` — mounts `<SaveParsingCard />` below the summary grid in the left column.
  - `src/features/parsing-history/index.ts` — re-exports `SaveParsingCard` and `useDefaultParsingTitle`.
  - `src/features/parsing-history/components/__TESTS__/save-parsing-card.test.tsx` — 4 integration tests: empty state, pre-filled title + payload on click, success alert + view link, error alert.
- **Phase 6 Group 2 — TanStack Query hooks for parsing history — `9e77513 feat(history): add tanstack query hooks and save/delete mutations`.**
  - `src/features/parsing-history/hooks/use-parsing-history-list.ts` — `useQuery({ queryKey: parsingKeys.list(uid), queryFn: () => listCurrentUserParsingRecords(), enabled: isAuthenticated })`.
  - `src/features/parsing-history/hooks/use-parsing-history-detail.ts` — `useQuery({ queryKey: parsingKeys.detail(uid, parsingId), queryFn: () => getCurrentUserParsingRecordById(parsingId), enabled: !!parsingId && isAuthenticated })`.
  - `src/features/parsing-history/hooks/use-save-parsing-record.ts` — `useMutation` calling `createParsingRecord`, on success invalidates `parsingKeys.list(uid)`.
  - `src/features/parsing-history/hooks/use-delete-parsing-record.ts` — `useMutation` calling `deleteCurrentUserParsingRecord`, on success invalidates `parsingKeys.list(uid)` and removes `parsingKeys.detail(uid, id)`.
  - `__TESTS__/` covers: list hook happy path + unauthenticated disabled; detail hook happy path + null result; save mutation + cache invalidation; delete mutation + cache invalidation; all four hooks read `useAuth` for `userId` gating.
  - `src/features/parsing-history/index.ts` barrel re-exports the four hooks.
- **Phase 6 Group 1 — Parsing-records Firestore repository (DONE — rolled into `9e77513`).**
  - `src/features/parsing-history/types/parsing-record.ts` — `ParsingRecordDocument` (full doc), `ParsingRecordInput` (no `userId`/`id`/`createdAt`/`updatedAt`), `ParsingRecordSummary` (list projection), `ParsingRecord` (doc + id).
  - `src/features/parsing-history/lib/firestore-parsing-records.ts` — `createParsingRecord`, `listCurrentUserParsingRecords`, `getCurrentUserParsingRecordById`, `deleteCurrentUserParsingRecord`. Derives `userId` from `auth.currentUser.uid`, stamps `createdAt`/`updatedAt` with `serverTimestamp()`, throws `FirestoreAuthError` on guest. `COLLECTION_NAME = "parsingRecords"`, `QUERY_LIMIT = 50`, `where("userId","==",uid) + orderBy("createdAt","desc")`.
  - `src/features/parsing-history/lib/__TESTS__/firestore-parsing-records.test.ts` — 11 tests covering: friendly error message; `userId` from auth (not input); `serverTimestamp()` on `createdAt`/`updatedAt`; correct `where`/`orderBy`/`limit` query shape; snapshot mapping; missing-doc returns `null`; `deleteDoc` with right id; every function throws `FirestoreAuthError` when `currentUser` is null.
  - `src/features/parsing-history/lib/index.ts` + `src/features/parsing-history/index.ts` — barrels re-export the four functions, `FirestoreAuthError`, and the four types.
- Phase 5 Groups 1–4 — `5763d69 feat(parser-ui): add protected layout, parser page, and result views` (ProtectedLayout + AppHeader, NewParsingPage shell, 5 summary cards, 4 tabs, validation alert, hydration gate, DraftIndicator, Clear Local Draft dialog, ParserInputCard).
- Phase 5 Group 5 — `de33e70 feat(parser): wire summary + tabs into NewParsingPage with responsive two-column layout` (useUiPrefsStore rehydrate, responsive grid, drop duplicate panel).
- Phase 5 Group 6 (post-phase polish) — `a407d67 fix(parser-ui): align auth card headers, migrate clear-draft to dialog, support flag-prefixed dev mode` (card header alignment, AlertDialog migration, dev script flag parsing).
- Phase 4 plumbing that Phase 5 consumed (already shipped before):
  - `3d2019a feat(parser): add indexeddb draft adapter and uid-scoped parser-draft store` (Group 5 + 6 plumbing)
  - `ed15ca2 feat(parser): add zustand ui preferences store with localstorage persistence`

## Current branch

- `dev` (untracked: `.logs/phase-5-task-groups.md`; modified: `.logs/current-task.md`; new: `src/pages/history-page.tsx`, `src/pages/__TESTS__/history-page.test.tsx`)

## Active scope

- **Next action:** **Phase 6 Group 5 — History detail page (`/history/:parsingId`)**.
  - Adds `src/pages/parsing-detail-page.tsx` rendered at `/history/:parsingId`; consumes `useParsingHistoryDetail(uid, parsingId)`; renders `LoadingState` / "Record not found" / `HistoryErrorState` / `ParsingDetailView` (a 4-tab read-only result view).
  - Reuses Phase 5 `ParserResultView` (verify it accepts a `result` prop and does not depend on the draft store).
  - Adds `DeleteParsingRecordDialog` (`AlertDialog` confirm) and a thin `useDeleteParsingRecordWithRedirect` wrapper that navigates to `/history` on success.
  - Swaps the remaining `historyPlaceholder` at `/history/:parsingId` for `<ParsingDetailPage />` in `src/app/router.tsx`.
  - Required reading before starting Group 5:
    1. `src/features/parser/components/parser-result-view.tsx` — confirm it can render a `result` prop without touching the draft store
    2. `src/features/parser/components/clear-draft-dialog.tsx` — AlertDialog pattern to mirror for the delete dialog
    3. `src/features/parsing-history/hooks/use-delete-parsing-record.ts` — return shape
    4. `src/features/parsing-history/lib/firestore-parsing-records.ts` — `ParsingRecord` shape rehydration
    5. `src/app/router.tsx` — current `/history/:parsingId` placeholder
  - The detail page does **not** duplicate Firestore data into Zustand.

## Phase 6 Group 2 checklist (DONE in `9e77513`)

- [x] `useParsingHistoryList` — `useQuery` reading `parsingKeys.list(uid)`, `enabled: isAuthenticated`.
- [x] `useParsingHistoryDetail(parsingId)` — `useQuery` reading `parsingKeys.detail(uid, parsingId)`, `enabled: !!parsingId && isAuthenticated`.
- [x] `useSaveParsingRecord` — `useMutation` calling `createParsingRecord`, on success invalidates `parsingKeys.list(uid)`.
- [x] `useDeleteParsingRecord` — `useMutation` calling `deleteCurrentUserParsingRecord`, on success invalidates `parsingKeys.list(uid)` and removes `parsingKeys.detail(uid, id)`.
- [x] All four hooks read `useAuth().user` for `uid` gating; never accept `uid` from a form.
- [x] `src/features/parsing-history/hooks/__TESTS__/` covers list/detail/mutations (QueryClientProvider harness, fakeIndexeddb Firestore mock).
- [x] `src/features/parsing-history/index.ts` barrel re-exports the four hooks.

## Group 6 (post-phase polish) checklist (DONE in `a407d67`)

- [x] Align login/register card headers (`gap-3`, `self-start`, `space-y-1.5`).
- [x] Migrate inline `ClearDraftButton` to `ClearDraftDialog` (AlertDialog pattern).
- [x] Drop obsolete `clear-draft-button.tsx` + test + barrel export.
- [x] `scripts/dev-unified.mjs` accepts `--flag-prefixed` argv (strips leading `--`).

## Phase 5 Group 5 checklist (DONE in `de33e70`)

- [x] Persist active parser tab to `localStorage` via `useUiPrefsStore`.
- [x] Rehydrate tab on first mount of `ParserResultView` via `useUiPrefsStore.persist.rehydrate()`.
- [x] Two-column responsive layout: input (left) + summary (right sticky) on `lg+`, stacked on mobile.
- [x] `ParsingResultTabs` spans both columns below the input card.
- [x] Drop the duplicate `ParserResultPanel` + unused `use-clear-local-draft` import.
- [x] `npm run format` / `lint` / `typecheck` / `test` (109 + 5 skipped) / `build` all pass.

## Phase 5 Groups 1–4 checklist (DONE in `5763d69`)

- [x] Add `ProtectedLayout` + `AppHeader` (brand + 3 nav links + user menu + mobile-collapsible nav).
- [x] Add `NewParsingPage` with `HydrationGate` + 2-column responsive grid + empty state.
- [x] Add `ParserInputCard` (textarea + 5000-char counter + Run + Clear draft).
- [x] Add `ParserSummaryGrid` (5 required cards + Warnings, responsive 2/3/6-col grid).
- [x] Add 4 tabs in `ParserResultView` (Table, Raw Groups, JSON, Trace).
- [x] Add `ValidationAlert` (error count + per-error code + full message list).
- [x] Add `ClearDraftDialog` (AlertDialog confirm pattern).
- [x] Mount `DraftIndicator` ("Draft saved locally on this browser").
- [x] Wrap all 4 protected routes in `ProtectedRoute > ProtectedLayout`.
- [x] Update `Dashboard` to use the new layout language (Cards).
- [x] Update `README.md` routes table and `ROADMAP.md` checklist.

## Verification

- Phase 5 final verification (per `ROADMAP.md`):
  - `npm run format`: passed
  - `npm run lint`: passed
  - `npm run typecheck`: passed
  - `npm run test`: passed (109 passed | 5 skipped — 114 total across 16 test files; +5 parser-runner / draft / hydration tests)
  - `npm run build`: passed
  - manual browser verification: blocked in this automated environment (no dev server / browser available)
- **Phase 6 Group 1 verification** (parsing-records repository):
  - `npm run format:check`: passed
  - `npm run lint`: passed
  - `npm run typecheck`: passed
  - `npm run test -- src/features/parsing-history/lib/__TESTS__/firestore-parsing-records.test.ts`: 11 passed
  - `npm run test`: 115 passed | 5 skipped (120 total across 16 test files; +6 new from Group 1, was 114)
  - `npm run build`: passed
  - `firebase/firestore` import audit: only `lib/firestore-parsing-records.ts`, the test, the `Timestamp` type import in `types/parsing-record.ts`, and the SDK boundary files (`lib/firebase/firebase.ts`, `lib/firebase/firestore.ts`) — no leakage into UI code.
- **Phase 6 Group 2 verification** (TanStack Query hooks):
  - `npm run format:check`: passed
  - `npm run lint`: passed
  - `npm run typecheck`: passed
  - `npm run test -- src/features/parsing-history/hooks/__TESTS__/parsing-history-hooks.test.ts`: 9 passed (list, detail, save mutation, delete mutation, auth-gated imports)
  - `npm run test`: 124 passed | 5 skipped (129 total across 16 test files; +9 new from Group 2, was 120)
  - `npm run build`: passed
  - `firebase/firestore` import audit: only `lib/firestore-parsing-records.ts` + Group 1 files + the test harness import `firestore-mock-setup`; hooks only import the repository wrappers.
- **Phase 6 Group 3 verification** (Save Result card on `NewParsingPage`):
  - `npm run format:check`: passed (1 prettier fix on `save-parsing-card.tsx`)
  - `npm run lint`: passed (0 errors)
  - `npm run typecheck`: passed
  - `npm run test -- src/features/parsing-history/`: 42 passed (helper + 4 card integration + repository + hooks)
  - `npm run test`: 137 passed | 5 skipped (142 total across 21 test files; +13 from Group 3: 4 helper + 4 card integration + 5 repository Group 1 additions, was 129)
  - `npm run build`: passed
  - `firebase/firestore` import audit: only `lib/firestore-parsing-records.ts` + the test harness import `firestore-mock-setup`; `SaveParsingCard` and the helper have no Firestore imports.
- **Phase 6 Group 4 verification** (History list page at `/history`):
  - `npm run format:check`: passed (5 prettier fixes on `history-page.tsx`, `format-parsing-summary.ts`, `history-list-item.tsx`, `history-empty-state.tsx`, `history-page.test.tsx`)
  - `npm run lint`: passed (0 errors)
  - `npm run typecheck`: passed
  - `npm run test -- src/pages/__TESTS__/history-page.test.tsx`: 4 passed (empty, populated, error, loading)
  - `npm run test`: 145 passed | 5 skipped (150 total across 22 test files; +4 from Group 4 smoke tests, was 142)
  - `npm run build`: passed
  - `firebase/firestore` import audit: still no `firebase/firestore` import in `src/pages/` or `src/features/parsing-history/components/`; the only files importing it are the repository and the test harness.
  - `useAuth()` gating: `HistoryPage` only fires `useParsingHistoryList` with a non-empty `uid` after auth has resolved, so a guest never triggers a Firestore read.
- **Phase 6 Group 5 verification** (History detail page at `/history/:parsingId`):
  - `npm run format:check`: passed
  - `npm run lint`: passed (0 errors)
  - `npm run typecheck`: passed
  - `npm run test -- src/pages/__TESTS__/parsing-detail-page.test.tsx`: 5 passed (not-found + back link, loading, error, populated, delete-confirm flow)
  - `npm run test`: 153 passed | 5 skipped (158 total across 23 test files; +5 from Group 5 smoke tests, was 150)
  - `npm run build`: passed
  - `firebase/firestore` import audit: still no `firebase/firestore` import in `src/pages/` or `src/features/parsing-history/components/`; the only files importing it are the repository and the test harness.
  - `ParserResultView` reuse: `ParserResultView` accepts a `result: ParserResult` prop and does not import the draft store. `ParsingDetailView` rehydrates a `ParserResult` from the stored fields and passes it straight through, so Phase 5's tab/summary/validation logic is reused with zero duplication.
  - `useAuth()` gating: `ParsingDetailPage` only fires `useParsingHistoryDetail` with a non-empty `uid` after auth has resolved, so a guest never triggers a Firestore read.

## Remaining Phase 5 items

- None. The retroactive plan flagged three items for **user review** before Phase 6 begins (`.logs/phase-5-task-groups.md` → "Deferred / To Review"):
  1. **Reset Sample button** — `DEFAULT_H1_SAMPLE` is in `constants/index.ts`; no dedicated button yet.
  2. **Clear Input button** — currently merged with `Clear Local Draft`; non-destructive textarea-only clear is not wired.
  3. **`useParserRunner` hook** — the Run action lives inline in `NewParsingPage`; no dedicated hook + tests.
     These can be scoped into a small Phase 5.x polish group via `/group-task-phase 5.1` if accepted.

## Phase 6 Group 1 checklist (DONE in `9e77513`)

- [x] Define `ParsingRecord`, `ParsingRecordDocument`, `ParsingRecordInput` (no `userId`/`id`/`createdAt`/`updatedAt`), `ParsingRecordSummary`.
- [x] Implement `listCurrentUserParsingRecords` (`where("userId","==",uid) + orderBy("createdAt","desc") + limit(50)`).
- [x] Implement `getCurrentUserParsingRecordById` (returns `null` on not-found).
- [x] Implement `createParsingRecord` (derives `userId` from `auth.currentUser.uid`, stamps `serverTimestamp()` on `createdAt` + `updatedAt`).
- [x] Implement `deleteCurrentUserParsingRecord` (`deleteDoc(doc(db,"parsingRecords",id))`).
- [x] `FirestoreAuthError` thrown when `auth.currentUser` is `null` on every function.
- [x] `src/features/parsing-history/lib/index.ts` + `src/features/parsing-history/index.ts` barrels re-export the four functions, the error class, and the four types.
- [x] 11 unit tests in `lib/__TESTS__/firestore-parsing-records.test.ts` (positive + negative per function, plus the error class).

## Reminders

- One logical commit per group.
- Do not push, merge, rebase, or cherry-pick automatically.
- Stop only the verified Node.js PID started by the active task; never `taskkill /f /im node.exe`.
- Update this file (`current-task.md`) and `ROADMAP.md` only after verification passes.
- After committing, append the new commit hash to the **Latest completed work** block above.
