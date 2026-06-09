# Phase 6 Audit

## Summary

- Phase: 6 — Firestore Parsing History
- Status: verified
- Branch: dev
- Latest commit: 48e11b2 docs: add phase-5 and phase-7 task group plans, update roadmap and current-task
- Working tree: clean

Phase 6 is feature-complete and verified. All five groups (repository, hooks, save UI, history list, history detail) are landed across four feat commits and verified by the standard `format:check` / `lint` / `typecheck` / `test` / `build` chain. Firestore Security Rules already isolated the `parsingRecords` collection by `request.auth.uid` in Phase 1, so the security contract is unchanged in this phase. State ownership is intact: TanStack Query owns the server state, the parser-draft Zustand store owns the unsaved local result, and the parser page is the only place that bridges the two (it reads from the draft store to send a snapshot to the save mutation, never the other way around).

## External Skill Coverage

| Domain                | Relevant Skill                                           |                   Installed |        Used | Notes                                                                                                                                        |
| --------------------- | -------------------------------------------------------- | --------------------------: | ----------: | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Firestore persistence | `firebase/agent-skills/firebase-firestore-standard`      | not installed (best-effort) | best-effort | Repository is the only SDK call site; one import in `types/parsing-record.ts` for the `Timestamp` type; rules in `firestore.rules`.          |
| Firestore rules       | `firebase/agent-skills/firestore-security-rules-auditor` | not installed (best-effort) | best-effort | Rules already covered the CRUD matrix in Phase 1; Phase 6 confirmed isolation at `firestore.rules:28-37` against the new repository surface. |
| UI primitives         | `shadcn/ui/shadcn`                                       | not installed (best-effort) | best-effort | Save card, history list, history detail use already-installed shadcn `card`, `button`, `input`, `alert`, `alert-dialog`.                     |
| Verification          | `verification-before-completion`                         |                         n/a |         n/a | Format / lint / typecheck / test / build all run below.                                                                                      |

No skill installation is required for this read-only audit; the relevant allowlisted skills are not currently installed and the repository rules say not to install skills automatically.

## Checklist Review

| Item                                       | Status   | Evidence                                                                                                                                                                                    | Notes                                                                                                                                |
| ------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Create parsing-history repository          | verified | `src/features/parsing-history/lib/firestore-parsing-records.ts:79-143`                                                                                                                      | Exports `createParsingRecord`, `listCurrentUserParsingRecords`, `getCurrentUserParsingRecordById`, `deleteCurrentUserParsingRecord`. |
| Create `createParsingRecord()`             | verified | `firestore-parsing-records.ts:79-97`                                                                                                                                                        | Returns the persisted record with its generated `id`.                                                                                |
| Create `listCurrentUserParsingRecords()`   | verified | `firestore-parsing-records.ts:103-115`                                                                                                                                                      | `where("userId","==",uid) + orderBy("createdAt","desc") + limit(50)`.                                                                |
| Create `getCurrentUserParsingRecordById()` | verified | `firestore-parsing-records.ts:122-132`                                                                                                                                                      | Returns `null` on `!snapshot.exists()`.                                                                                              |
| Create `deleteCurrentUserParsingRecord()`  | verified | `firestore-parsing-records.ts:139-143`                                                                                                                                                      | `deleteDoc(doc(db, COLLECTION_NAME, parsingId))`.                                                                                    |
| Derive `userId` from Firebase Auth         | verified | `firestore-parsing-records.ts:57-63` + `:80` + `:104` + `:125` + `:140` (`requireCurrentUser()`); tested in `__TESTS__/firestore-parsing-records.test.ts`.                                  | `uid` is read from `auth.currentUser`, never from a form input.                                                                      |
| Add `serverTimestamp()` for `createdAt`    | verified | `firestore-parsing-records.ts:92`; types in `types/parsing-record.ts:45`.                                                                                                                   | `ParsingRecordDocument.createdAt: Timestamp`.                                                                                        |
| Add `serverTimestamp()` for `updatedAt`    | verified | `firestore-parsing-records.ts:93`; types in `types/parsing-record.ts:47`.                                                                                                                   | `ParsingRecordDocument.updatedAt: Timestamp`.                                                                                        |
| Add TanStack Query list hook               | verified | `src/features/parsing-history/hooks/use-parsing-history-list.ts:15-21`; tests in `__TESTS__/use-parsing-history-list.test.tsx`.                                                             | Key = `parsingKeys.list(uid)`, `enabled: uid.length > 0`.                                                                            |
| Add TanStack Query detail hook             | verified | `src/features/parsing-history/hooks/use-parsing-history-detail.ts:16-25`; tested in `__TESTS__/use-parsing-history-detail.test.tsx` (6 tests) — also exercises the `enabled: false` branch. | Key = `parsingKeys.detail(uid, parsingId)`.                                                                                          |
| Add TanStack Query create mutation         | verified | `src/features/parsing-history/hooks/use-save-parsing-record.ts:18-27`; tested in `__TESTS__/use-save-parsing-record.test.tsx`.                                                              | Calls `createParsingRecord`; `onSuccess` invalidates the list.                                                                       |
| Add TanStack Query delete mutation         | verified | `src/features/parsing-history/hooks/use-delete-parsing-record.ts:14-26`; tested in `__TESTS__/use-delete-parsing-record.test.tsx`.                                                          | Invalidates both `list(uid)` and `detail(uid, id)` on success.                                                                       |
| Invalidate history cache after create      | verified | `use-save-parsing-record.ts:23-25`; test in `__TESTS__/use-save-parsing-record.test.tsx`.                                                                                                   | `void queryClient.invalidateQueries({ queryKey: parsingKeys.list(uid) })`.                                                           |
| Invalidate history cache after delete      | verified | `use-delete-parsing-record.ts:19-23`; test in `__TESTS__/use-delete-parsing-record.test.tsx`.                                                                                               | Both list and detail keys invalidated.                                                                                               |
| Add `Save Result` button                   | verified | `src/features/parsing-history/components/save-parsing-card.tsx:120-127` (`Save to history` button).                                                                                         | Mounted in `src/pages/new-parsing-page.tsx:56`.                                                                                      |
| Disable save until parsing succeeds        | verified | `save-parsing-card.tsx:101` (`submitEnabled = trimmedTitle.length > 0 && canSave`) + `:123` (`disabled={!submitEnabled \|\| isSaving}`).                                                    | `canSave` = `uid.length > 0`; the input is rendered only when `hasResult`.                                                           |
| Add title field with sensible default      | verified | `src/features/parsing-history/hooks/use-default-parsing-title.ts:11-17` + 4 tests in `__TESTS__/use-default-parsing-title.test.ts`.                                                         | Default = `${code} — yyyy-MM-dd HH:mm`; empty `code` returns `""`.                                                                   |
| Create `/history`                          | verified | `src/app/router.tsx:51-53` mounts `<HistoryPage />`; `src/pages/history-page.tsx`.                                                                                                          | Wrapped in the protected layout via the shared `ProtectedRoute` branch.                                                              |
| Create `/history/:parsingId`               | verified | `src/app/router.tsx:54-57` mounts `<ParsingDetailPage />`; `src/pages/parsing-detail-page.tsx`.                                                                                             | Reads `parsingId` from `useParams`.                                                                                                  |
| Add history empty state                    | verified | `src/features/parsing-history/components/history-empty-state.tsx` (re-exported from `index.ts:16`); smoke test in `__TESTS__/history-page.test.tsx` (empty branch).                         | CTA points to `/parsing/new`.                                                                                                        |
| Add history loading state                  | verified | `src/features/parsing-history/components/history-loading-state.tsx` (re-exported `index.ts:19`).                                                                                            | Rendered while `!isAuthReady` or `query.isLoading`.                                                                                  |
| Add history error state                    | verified | `src/features/parsing-history/components/history-error-state.tsx` (re-exported `index.ts:17`); smoke test for the error branch.                                                             | Receives the query's error message.                                                                                                  |
| Add parsing-detail view                    | verified | `src/features/parsing-history/components/parsing-detail-view.tsx:29-81`; smoke test in `__TESTS__/parsing-detail-page.test.tsx` (populated branch).                                         | Rehydrates a `ParserResult` and reuses `ParserResultView` from Phase 5.                                                              |
| Add delete confirmation                    | verified | `src/features/parsing-history/components/delete-parsing-record-dialog.tsx:28-55` (AlertDialog); smoke test for the delete-confirm flow.                                                     | Title "Delete this record?"; "Delete" action styled destructive.                                                                     |
| Handle unauthorized or missing record      | verified | `src/pages/parsing-detail-page.tsx:53-62` renders `Record not found.` when `query.data === null`; smoke test for the not-found branch.                                                      | Firestore Security Rules reject cross-user reads server-side.                                                                        |

### Stored snapshot fields (declared in `firestore.rules` and `types/parsing-record.ts:13-48`)

`userId`, `title`, `code`, `rawInput`, `summary`, `rawGroups`, `aggregatedRows`, `trace`, `warnings`, `createdAt`, `updatedAt` — all stored and re-hydrated by `ParsingDetailView`.

### State ownership audit (cross-cutting)

- `firebase/firestore` imports are confined to `src/features/parsing-history/lib/firestore-parsing-records.ts`, its test, `src/features/parsing-history/types/parsing-record.ts` (only the `Timestamp` type), and the SDK boundary files `src/lib/firebase/firebase.ts` + `src/lib/firebase/firestore.ts`. No leakage into `src/pages/` or `src/features/parsing-history/components/`. Confirmed by `grep -rln "from \"firebase/firestore\"" src/`.
- TanStack Query keys include the Firebase UID: `parsingKeys.list(uid)` and `parsingKeys.detail(uid, id)` (`src/features/parsing-history/lib/parsing-history.keys.ts:24-38`).
- `queryClient.clear()` runs on logout (`src/features/auth/hooks/use-logout.ts:17`).
- Parser drafts persist to IndexedDB through `useParserDraftStore` (Phase 4); the local-only `useUiPrefsStore` uses `localStorage` (Phase 4).
- The parser-draft store is the **only** place where a TanStack Query result is touched. `SaveParsingCard` reads from it (the unsaved draft) to feed the save mutation — it never writes Firestore records back into the draft store. Confirmed by `grep` on `useParserDraftStore` / `useUiPrefsStore` in `src/features/parsing-history/` and `src/pages/`.
- No Firebase auth token, refresh token, or Firebase user object is persisted to `localStorage`, `sessionStorage`, IndexedDB, Zustand, or cookies (Phase 2 invariant preserved).

### Test coverage (focused, in scope for Phase 6)

- `src/features/parsing-history/lib/__TESTS__/firestore-parsing-records.test.ts` — 12 tests (covers `requireCurrentUser`, `userId` derivation, `serverTimestamp()` shape, `where`/`orderBy`/`limit` query, snapshot mapping, not-found, delete, error class).
- `src/features/parsing-history/lib/__TESTS__/format-parsing-summary.test.ts` — 4 tests.
- `src/features/parsing-history/lib/__TESTS__/parsing-history.keys.test.ts` — 9 tests.
- `src/features/parsing-history/hooks/__TESTS__/use-default-parsing-title.test.ts` — 4 tests.
- `src/features/parsing-history/hooks/__TESTS__/use-delete-parsing-record.test.tsx` — 4 tests.
- `src/features/parsing-history/hooks/__TESTS__/use-parsing-history-list.test.tsx` — 6 tests (incl. `enabled: false` when `uid` is empty).
- `src/features/parsing-history/hooks/__TESTS__/use-save-parsing-record.test.tsx` — 4 tests (incl. list-cache invalidation).
- `src/features/parsing-history/components/__TESTS__/save-parsing-card.test.tsx` — 4 integration tests.
- `src/pages/__TESTS__/history-page.test.tsx` — 4 smoke tests (empty, populated, error, loading).
- `src/pages/__TESTS__/parsing-detail-page.test.tsx` — 8 smoke tests (not-found + back link, loading, error, populated title/code/timestamps, delete dialog flow including mutate-when-confirmed + navigate-to-`/history`).

### Firestore Security Rules (read-only confirmation)

`firestore.rules:28-37` continues to enforce `isOwner(request.auth.uid)` for read, create, update, and delete on `/parsingRecords/{recordId}`. The new repository's `requireCurrentUser()` is a client-side guard that throws `FirestoreAuthError` when no user is signed in; the rules are the authoritative server-side check. The repository does not duplicate the rule client-side (no `userId` field in `ParsingRecordInput`), which is the right place for that contract.

## Verification

- `npm run format:check`: passed
- `npm run lint`: passed (0 errors)
- `npm run typecheck`: passed
- `npm run test`: passed (153 passed | 5 skipped — 158 total across 24 test files; +44 Phase 6 tests above the 109 baseline)
- `npm run build`: passed (production bundle emitted under `dist/`)
- Focused test pass on the Phase 6 surface: 58 tests across 10 files (all green)
- Firebase manual verification: blocked (no `.env.local` / Firebase project in this automated environment; UI flows are covered by the unit and smoke tests)

## Findings

### Critical

- None.

### Important

- None. The phase is feature-complete and all four open MVP acceptance items ("User can save result to Firestore", "User can view parsing history", "User can open saved parsing detail", "User can delete saved record") are closed.

### Minor

- The `ParsingDetailView` rehydration sets `errors: []` (line 43) even when `record.warnings > 0`. This is documented inline ("the only honest value we can produce here") because the stored shape collapses per-row errors into a summary count, but it does mean a saved record with warnings no longer shows the validation alert. A future polish group could persist `errors` alongside `warnings` to make the detail view identical to the live parser view. Not in scope for this phase.
- `useParsingHistoryList` and `useParsingHistoryDetail` fall back to a literal `["parsingRecords", "list", "disabled"]` / `["parsingRecords", "detail", "disabled"]` key when the disabled branch is in effect. This avoids the `parsingKeys.list("")` throw but is also a non-namespaced key. A more strict approach would skip calling `useQuery` entirely when disabled; this is a stylistic preference and the current code is functionally correct.
- The history page is a single client-side `getDocs` call capped at 50. Pagination, infinite scroll, and live `onSnapshot` updates are intentionally deferred (see `.logs/phase-6-task-groups.md` → "Explicitly NOT in this phase").

## Recommended Next Action

- The phase is ready to close. The remaining item from `current-task.md` is the post-Group-5 final commit. If the user wants one logical commit, package the audit + roadmap checklist + `current-task.md` updates as `docs(phase-6): record audit and close phase` (or skip and let the audit be its own documentation). After that, the project is unblocked for **Phase 7 — Dashboard and Client Demo Polish** (see `.logs/phase-7-task-groups.md` and the Phase 7 section of `ROADMAP.md`).
