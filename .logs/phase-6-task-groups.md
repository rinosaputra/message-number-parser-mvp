# Phase 6 Task Groups

## Phase Goal

Save parsing snapshots to Firestore and display user-owned parsing history. By the end of the phase, a signed-in user can save a successful parser result, see it in a history list, open a saved detail, and delete it; saved records are isolated by `userId` server-side, and Firestore records are not duplicated into Zustand.

The phase closes the four open MVP acceptance items: "User can save result to Firestore", "User can view parsing history", "User can open saved parsing detail", "User can delete saved record".

---

## Source Checklist Traceability

| ROADMAP.md requirement                     | Task group               | Verification                                                                                                                                                                                                     |
| ------------------------------------------ | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create parsing-history repository          | Group 1 — Repository     | `firestore-parsing-records.ts` exports `listCurrentUserParsingRecords`, `getCurrentUserParsingRecordById`, `createParsingRecord`, `deleteCurrentUserParsingRecord`; all derive `userId` from `auth.currentUser`. |
| Create `createParsingRecord()`             | Group 1 — Repository     | Same as above; also stamps `serverTimestamp()` on `createdAt` and `updatedAt`.                                                                                                                                   |
| Create `listCurrentUserParsingRecords()`   | Group 1 — Repository     | Same as above; ordered by `createdAt desc`.                                                                                                                                                                      |
| Create `getCurrentUserParsingRecordById()` | Group 1 — Repository     | Same as above; returns `null` for not-found.                                                                                                                                                                     |
| Create `deleteCurrentUserParsingRecord()`  | Group 1 — Repository     | Same as above; deletes by document id scoped to `userId`.                                                                                                                                                        |
| Derive `userId` from Firebase Auth         | Group 1 — Repository     | Unit test asserts `userId` is read from `auth.currentUser`, never from input.                                                                                                                                    |
| Add `serverTimestamp()` for `createdAt`    | Group 1 — Repository     | Repository uses `serverTimestamp()`; verified by snapshot test using a fake `Timestamp.now()`.                                                                                                                   |
| Add `serverTimestamp()` for `updatedAt`    | Group 1 — Repository     | Same as above.                                                                                                                                                                                                   |
| Add TanStack Query list hook               | Group 2 — Hooks          | `useParsingHistoryList(uid)` returns `useQuery`-shaped object; key = `parsingKeys.list(uid)`.                                                                                                                    |
| Add TanStack Query detail hook             | Group 2 — Hooks          | `useParsingHistoryDetail(uid, id)` returns `useQuery`-shaped object; enabled only when both args non-empty.                                                                                                      |
| Add TanStack Query create mutation         | Group 2 — Hooks          | `useSaveParsingRecord(uid)` returns `useMutation`; on success invalidates `parsingKeys.list(uid)`.                                                                                                               |
| Add TanStack Query delete mutation         | Group 2 — Hooks          | `useDeleteParsingRecord(uid)` returns `useMutation`; on success invalidates `parsingKeys.list(uid)` + `detail(uid, id)`.                                                                                         |
| Invalidate history cache after create      | Group 2 — Hooks          | Same as above; verified by unit test against a fake `QueryClient`.                                                                                                                                               |
| Invalidate history cache after delete      | Group 2 — Hooks          | Same as above.                                                                                                                                                                                                   |
| Add `Save Result` button                   | Group 3 — Parser Save UI | `ParserSaveCard` rendered on `/parsing/new`; button disabled while result is invalid / has errors / is missing.                                                                                                  |
| Disable save until parsing succeeds        | Group 3 — Parser Save UI | `canSave = resultExists && errors.length === 0 && isReady`.                                                                                                                                                      |
| Add title field with sensible default      | Group 3 — Parser Save UI | Default = `${code} — ${formatDate(now)}` or `<code> — <local date>`; editable input.                                                                                                                             |
| Create `/history`                          | Group 4 — History list   | `src/pages/history-page.tsx` rendered at `/history`; protected by `ProtectedRoute`.                                                                                                                              |
| Create `/history/:parsingId`               | Group 5 — History detail | `src/pages/parsing-detail-page.tsx` rendered at `/history/:parsingId`; protected by `ProtectedRoute`.                                                                                                            |
| Add history empty state                    | Group 4 — History list   | `HistoryEmptyState` shown when list returns zero rows.                                                                                                                                                           |
| Add history loading state                  | Group 4 — History list   | `LoadingState` shown while query `isLoading`.                                                                                                                                                                    |
| Add history error state                    | Group 4 — History list   | `ErrorAlert` shown on query `isError`.                                                                                                                                                                           |
| Add delete confirmation                    | Group 5 — History detail | `AlertDialog` confirmation on detail page "Delete this record?"; triggers `useDeleteParsingRecord`.                                                                                                              |
| Handle unauthorized or missing record      | Group 5 — History detail | Detail page shows "Record not found" empty state when `isSuccess && data == null`; sign-out returns to `/login`.                                                                                                 |

### Stored snapshot fields (already declared in `firestore.rules`)

`userId`, `title`, `code`, `rawInput`, `summary`, `rawGroups`, `aggregatedRows`, `trace`, `warnings`, `createdAt`, `updatedAt` — covered by the repository's `ParsingRecord` type in Group 1.

### Explicitly NOT in this phase (deferred)

- Editing a saved title (deferred backlog)
- CSV / XLSX export (deferred backlog)
- Pagination / infinite scroll (deferred — small list size in MVP)
- Real-time `onSnapshot` listeners (deferred — explicit invalidation is sufficient for MVP)
- Sharing / public links (deferred)

---

## Relevant Trusted Skills

| Task Group               | Required Skill                                           | Install If Missing? | Reason                                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Group 1 — Repository     | `firebase/agent-skills/firebase-firestore-standard`      | No                  | Repository is the only Firestore SDK call site; the existing Phase 1/1.5 setup already established the SDK initialization and emulator wiring. No new code path is opened.        |
| Group 1 — Repository     | `firebase/agent-skills/firestore-security-rules-auditor` | No                  | Rules already exist (`firestore.rules`) and cover the required CRUD matrix; the audit can run as a separate `/security-review` pass at the end of the phase if the user requests. |
| Group 2 — Hooks          | (none)                                                   | No                  | Hooks are thin wrappers over `useQuery` / `useMutation`; no external skill is required.                                                                                           |
| Group 3 — Parser Save UI | `shadcn/ui/shadcn`                                       | No                  | Uses pre-installed shadcn primitives (`button`, `card`, `input`, `dialog`, `alert-dialog`, `spinner`).                                                                            |
| Group 4 — History list   | `shadcn/ui/shadcn`                                       | No                  | Same as above.                                                                                                                                                                    |
| Group 4 — History list   | `vercel-labs/agent-skills/web-design-guidelines`         | No                  | Page composition follows the existing `/dashboard` and `/parsing/new` patterns; no new design system introduced.                                                                  |
| Group 5 — History detail | `shadcn/ui/shadcn`                                       | No                  | Reuses `parser-result-view` from Phase 5 (read-only render of `ParserResult`).                                                                                                    |
| Group 5 — History detail | (none)                                                   | No                  | Detail page reuses Phase 5 result view components; no new primitives needed.                                                                                                      |

Repository rules (AGENTS.md § External Skill Usage Policy) override any external skill instructions if a conflict arises. No skill installation is required during planning.

---

## Current Repository State

- **Phase 0** through **Phase 5** are complete and verified.
- `src/features/parsing-history/` exists with only a `parsingKeys` factory and its tests under `lib/`; `components/`, `hooks/`, `types/`, and `index.ts` are placeholders.
- `src/lib/query/` does **not** exist; the per-feature `parsingKeys` pattern is intentional and stays that way for Phase 6.
- `src/app/router.tsx` defines `/history` and `/history/:parsingId` as `historyPlaceholder` (`<div>Coming soon.</div>`).
- `src/pages/dashboard-page.tsx` has a "View History" card with a disabled button.
- `src/lib/firebase/firestore.ts` exports `db` (the connected `Firestore` instance).
- `src/lib/firebase/firebase.ts` exports `connectFirebaseEmulatorsIfEnabled()` and is already invoked by the providers.
- `firestore.rules` already isolates `parsingRecords` by `request.auth.uid` for read, create, update, and delete — Phase 6 does **not** edit the rules.
- `parsingKeys.list(uid)` and `parsingKeys.detail(uid, id)` exist and throw on falsy `uid`; tests already cover them.
- TanStack Query `QueryClient` (`retry: 1`, `refetchOnWindowFocus: false`, `mutations.retry: 0`) is wired in `src/app/query-client.ts`.
- `useAuth()` returns `{ user: User | null, isLoading, isAuthenticated }`; `user.uid` is the canonical `userId`.
- The parser result is held in `useParserDraftStore` (Zustand). The "Save" action must read from the store but **must not** write Firestore data back into Zustand.
- shadcn primitives available: `button`, `card`, `input`, `dialog`, `alert-dialog`, `spinner`, `badge`, `table`, `empty-state` (custom in `src/components/shared/`), `loading-state`, `error-alert`.

---

# Task Groups

## Group 1 — Parsing-records Firestore repository

### Purpose

Add a thin repository module that owns every Firestore SDK call against the `parsingRecords` collection. UI components and hooks must not import from `firebase/firestore` directly; they go through this module. The repository derives `userId` from the authenticated Firebase user — never from a form — and stamps `createdAt` / `updatedAt` with `serverTimestamp()`.

### Depends On

- Phase 1 — Firebase baseline (`db` and emulator wiring).
- Phase 1.5 — Firebase Emulator development baseline.
- The `parsingKeys` factory at `src/features/parsing-history/lib/parsing-history.keys.ts`.

### Files Likely Touched

- `src/features/parsing-history/types/parsing-record.ts` (new) — `ParsingRecord` shape with all 11 fields, `ParsingRecordInput` shape for create calls, `ParsingRecordSummary` shape for list cards.
- `src/features/parsing-history/lib/firestore-parsing-records.ts` (new) — the four repository functions.
- `src/features/parsing-history/lib/__TESTS__/firestore-parsing-records.test.ts` (new) — unit tests with an in-memory `FakeFirestore` (no emulator dependency).
- `src/features/parsing-history/index.ts` — re-export `ParsingRecord`, `ParsingRecordInput`, `ParsingRecordSummary`, and the four repository functions.

### Checklist

- [ ] Define `ParsingRecord` (full document shape including `id`) and `ParsingRecordInput` (fields the client sends on create; no `userId`, no `id`, no `createdAt`, no `updatedAt`).
- [ ] Define `ParsingRecordSummary` — a projection of `ParsingRecord` for list cards (`id`, `title`, `code`, `summary`, `createdAt`, `updatedAt`).
- [ ] Implement `listCurrentUserParsingRecords()` — reads `query(collection(db, "parsingRecords"), where("userId","==",currentUser.uid), orderBy("createdAt","desc"), limit(50))`. Returns `ParsingRecord[]` mapped from the snapshot.
- [ ] Implement `getCurrentUserParsingRecordById(id)` — reads `doc(db, "parsingRecords", id)`. Returns `null` on `not-found` (the rules will reject cross-user access, so this is a defensive check).
- [ ] Implement `createParsingRecord(input)` — derives `userId` from `auth.currentUser.uid`, fills `createdAt`/`updatedAt` with `serverTimestamp()`, sets the resulting document id in the returned `ParsingRecord`.
- [ ] Implement `deleteCurrentUserParsingRecord(id)` — calls `deleteDoc(doc(db, "parsingRecords", id))`.
- [ ] Add an internal guard: if `auth.currentUser` is `null`, throw a `FirestoreAuthError` with a developer-friendly message. The repository never silently produces a "guest" record.
- [ ] Export a single barrel from `src/features/parsing-history/index.ts`.
- [ ] Write unit tests:
  - [ ] `userId` is read from `auth.currentUser.uid`, never from `input.userId` (input strips the field).
  - [ ] `createParsingRecord` sets `createdAt` and `updatedAt` to `serverTimestamp()`.
  - [ ] `listCurrentUserParsingRecords` issues the correct `where("userId","==",uid)` + `orderBy("createdAt","desc")` query.
  - [ ] `getCurrentUserParsingRecordById` returns `null` for a missing document.
  - [ ] `deleteCurrentUserParsingRecord` issues `deleteDoc` with the right doc id.
  - [ ] All four functions throw `FirestoreAuthError` when `currentUser` is `null`.

### Verification

- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test -- src/features/parsing-history/lib/__TESTS__/firestore-parsing-records.test.ts` passes.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.

### Exit Criteria

- [ ] No file outside `src/features/parsing-history/lib/firestore-parsing-records.ts` imports from `firebase/firestore`.
- [ ] `userId` cannot be passed in via the `ParsingRecordInput` type — the field is stripped at compile time.
- [ ] `createdAt` and `updatedAt` are always `serverTimestamp()` values, never client-side `Date.now()`.
- [ ] All four repository functions have at least one positive and one negative test case.

### Suggested Commit

`feat(history): add firestore parsing-records repository`

---

## Group 2 — TanStack Query hooks (list, detail, create, delete)

### Purpose

Expose the repository to the UI through four typed hooks that own the cache lifecycle. The list and detail keys are scoped by `uid` (existing `parsingKeys` factory). The mutations invalidate the list on create and both list + detail on delete.

### Depends On

- Group 1 — Repository.

### Files Likely Touched

- `src/features/parsing-history/hooks/use-parsing-history-list.ts` (new).
- `src/features/parsing-history/hooks/use-parsing-history-detail.ts` (new).
- `src/features/parsing-history/hooks/use-save-parsing-record.ts` (new).
- `src/features/parsing-history/hooks/use-delete-parsing-record.ts` (new).
- `src/features/parsing-history/hooks/__TESTS__/use-parsing-history-list.test.tsx` (new) — uses `@testing-library/react` and a fresh `QueryClient`.
- `src/features/parsing-history/hooks/__TESTS__/use-save-parsing-record.test.tsx` (new).
- `src/features/parsing-history/hooks/__TESTS__/use-delete-parsing-record.test.tsx` (new).
- `src/features/parsing-history/index.ts` — re-export the four hooks.

### Checklist

- [x] Implement `useParsingHistoryList(uid)`:
  - [x] `useQuery({ queryKey: parsingKeys.list(uid), queryFn: () => listCurrentUserParsingRecords(), enabled: !!uid })`.
  - [x] Returns `{ data, isLoading, isError, error, refetch }` from `useQuery`.
- [x] Implement `useParsingHistoryDetail(uid, id)`:
  - [x] `useQuery({ queryKey: parsingKeys.detail(uid, id), queryFn: () => getCurrentUserParsingRecordById(id), enabled: !!uid && !!id })`.
- [x] Implement `useSaveParsingRecord(uid)`:
  - [x] `useMutation({ mutationFn: (input: ParsingRecordInput) => createParsingRecord(input), onSuccess: () => queryClient.invalidateQueries({ queryKey: parsingKeys.list(uid) }) })`.
  - [x] Returns `{ mutate, mutateAsync, isPending, isError, error, data }`.
- [x] Implement `useDeleteParsingRecord(uid)`:
  - [x] `useMutation({ mutationFn: (id: string) => deleteCurrentUserParsingRecord(id), onSuccess: (_data, id) => { invalidate list(uid); invalidate detail(uid, id); } })`.
- [x] Add the `QueryClient` import from `@/app/query-client` for `useMutation` invalidations (do **not** re-create one — reuse the singleton).
- [x] Add hook unit tests using `renderHook` against a fresh `QueryClient` and a fake repository (use `vi.fn()`):
  - [x] `useParsingHistoryList` is `enabled: false` when `uid` is `""`.
  - [x] `useParsingHistoryList` returns the repository's data on success.
  - [x] `useSaveParsingRecord` invalidates `parsingKeys.list(uid)` on success.
  - [x] `useDeleteParsingRecord` invalidates both list and detail on success.
  - [x] `useDeleteParsingRecord` invalidates `parsingKeys.detail(uid, id)` with the **mutated id**, not a static one.

### Verification

- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test -- src/features/parsing-history/hooks/__TESTS__/` passes.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.

### Exit Criteria

- [x] All four hooks are wired to the existing `QueryClient` (no new client is created).
- [x] Cache invalidation is correct: list after create, list + detail after delete.
- [x] Hooks do not duplicate Firestore data into Zustand anywhere.
- [x] Hooks are not called from outside React (no global cache pollution from import side effects).

### Suggested Commit

`feat(history): add tanstack query hooks for parsing-records`

---

## Group 3 — Save Result UI on the parser page

### Purpose

Add a `Save Result` card to `/parsing/new` so the user can persist a successful parse to Firestore. The card reads the latest result from `useParserDraftStore` (the source of truth) but writes through `useSaveParsingRecord`. The card must not flash "Saved" before the mutation succeeds and must not duplicate the saved record back into Zustand.

### Depends On

- Group 2 — Hooks.
- Phase 5 — parser-page layout and `useParserDraftStore`.

### Files Likely Touched

- `src/features/parsing-history/components/save-parsing-card.tsx` (new) — input for `title`, save button, status display.
- `src/features/parsing-history/hooks/use-default-parsing-title.ts` (new) — pure helper: `(code: string, date: Date) => string` that returns `${code} — ${format(date, "yyyy-MM-dd HH:mm")}` (uses `date-fns`, already a dependency). `format` is passed in to keep the helper testable.
- `src/features/parsing-history/hooks/__TESTS__/use-default-parsing-title.test.ts` (new) — small focused tests.
- `src/pages/new-parsing-page.tsx` — mount `SaveParsingCard` under the summary grid (or in a new column on `lg:`).
- `src/features/parsing-history/index.ts` — re-export `SaveParsingCard` and the helper hook.

### Checklist

- [ ] Implement `useDefaultParsingTitle(code, date)`:
  - [ ] Returns `""` when `code` is empty (defensive — the parser would have produced an error anyway).
  - [ ] Otherwise returns `${code} — ${format(date, "yyyy-MM-dd HH:mm")}`.
- [ ] Implement `SaveParsingCard`:
  - [ ] Reads `result` from `useParserDraftStore` (selector: `s.draft.result`).
  - [ ] `const isReady = useParserDraftStore(s => s.status === "ready")`.
  - [ ] `const isValid = result != null && result.errors.length === 0`.
  - [ ] `const canSave = isReady && isValid`.
  - [ ] Local `title` state seeded from `useDefaultParsingTitle(result?.code ?? "", new Date())` on first render **only** (effect with empty deps guarded by a `useRef` flag — or use the parser `code` as the dep so it re-seeds when the user runs a new parse).
  - [ ] Renders a `Card` with `Input` for the title, `Button` for save, and a status line below.
  - [ ] Save button calls `useSaveParsingRecord(uid).mutateAsync({ title, code, rawInput, summary, rawGroups, aggregatedRows, trace, warnings })` (all 9 fields — no `userId`, no `createdAt`, no `updatedAt`).
  - [ ] On success, shows "Saved — open in history" with a `<Link to="/history">` link.
  - [ ] On error, shows the error message in a destructive `Alert`.
  - [ ] Button is `disabled` while `isPending`, while `!canSave`, or when the title is empty.
- [ ] Wire the card into `src/pages/new-parsing-page.tsx` below the summary grid (or on the right column on `lg:`). Keep the existing layout for other elements.
- [ ] Add a focused unit test for the helper.
- [ ] Add an integration test (Vitest + Testing Library) that mounts `SaveParsingCard` with a fake `QueryClient`, fires the mutation, and asserts the success status appears. (Repository call is mocked via `vi.mock`.)

### Verification

- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test -- src/features/parsing-history/` passes.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.

### Exit Criteria

- [ ] Save is disabled when the parser has errors, when no result is loaded, or when the draft is not ready.
- [ ] Save button text changes to "Saving…" while the mutation is pending.
- [ ] On success, the card shows a link to `/history`; the Zustand `useParserDraftStore` is **not** mutated by the save.
- [ ] On failure, an error is shown with a developer-friendly message; the card does not silently succeed.

### Suggested Commit

`feat(history): add save parsing result card to parser page`

---

## Group 4 — History list page (`/history`)

### Purpose

Render a signed-in user's saved parsing records at `/history`, with loading, empty, and error states. The list is paged by the repository's 50-item cap; no infinite scroll in this phase.

### Depends On

- Group 2 — Hooks (`useParsingHistoryList`).

### Files Likely Touched

- `src/features/parsing-history/components/history-list-item.tsx` (new) — single card per record.
- `src/features/parsing-history/components/history-empty-state.tsx` (new).
- `src/features/parsing-history/components/history-error-state.tsx` (new).
- `src/features/parsing-history/components/history-loading-state.tsx` (new).
- `src/features/parsing-history/lib/format-parsing-summary.ts` (new) — pure helper that turns a `ParserSummary` into "Code H1 · 12 rows · 13 groups · 93 items · 395 total".
- `src/features/parsing-history/lib/__TESTS__/format-parsing-summary.test.ts` (new).
- `src/pages/history-page.tsx` (new) — page-level composition.
- `src/app/router.tsx` — replace `historyPlaceholder` at `/history` with `<HistoryPage />`. Leave the detail placeholder for Group 5.
- `src/pages/dashboard-page.tsx` — enable the "View History" link (`disabled` → live `<Link>`).
- `src/features/parsing-history/index.ts` — re-export new components.

### Checklist

- [ ] Implement `formatParsingSummary(summary)` — pure, deterministic string. Trims trailing zero fields gracefully.
- [ ] Implement `HistoryListItem` — a `Card` with title, code, summary line, `createdAt` formatted via `format(createdAt.toDate(), "yyyy-MM-dd HH:mm")`, and a `<Link to={`/history/${id}`}>`.
- [ ] Implement `HistoryEmptyState` — friendly "No saved parsings yet" message + a `<Link to="/parsing/new">` to "Create your first parsing".
- [ ] Implement `HistoryErrorState` — uses the existing `ErrorAlert` shared component (`src/components/shared/error-alert.tsx`).
- [ ] Implement `HistoryLoadingState` — uses the existing `LoadingState` shared component.
- [ ] Implement `HistoryPage`:
  - [ ] Reads `uid` from `useAuth()`; if `isLoading` or no `uid`, render `HistoryLoadingState`.
  - [ ] Calls `useParsingHistoryList(uid)`.
  - [ ] Renders `HistoryErrorState` on `isError`, `HistoryEmptyState` when `data` is an empty array, the list otherwise.
  - [ ] Adds a "New parsing" link in the page header.
- [ ] Update `src/app/router.tsx`: import `HistoryPage` and swap it in for the `/history` route.
- [ ] Update `src/pages/dashboard-page.tsx`: remove `disabled` and `aria-disabled` from the "View History" button; update the card description ("Review your saved parsings" instead of "Review past parsings once history sync is enabled").
- [ ] Add unit tests for `formatParsingSummary`.
- [ ] Add a smoke test for `HistoryPage` (Vitest + Testing Library) that mounts it with a fake `QueryClient` returning an empty array → asserts `HistoryEmptyState` is rendered; another that returns a single record → asserts the list item title is rendered.

### Verification

- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test -- src/features/parsing-history/ src/pages/` passes.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.

### Exit Criteria

- [ ] `/history` renders three states (loading, empty, populated) correctly.
- [ ] Each list item links to `/history/:id`.
- [ ] No Firestore SDK import in any file under `src/pages/` or `src/features/parsing-history/components/`.
- [ ] The dashboard "View History" link is live and navigates to `/history`.

### Suggested Commit

`feat(history): add history list page with empty and error states`

---

## Group 5 — History detail page (`/history/:parsingId`)

### Purpose

Render a saved parsing record at `/history/:parsingId` as a read-only four-tab view, identical to the parser page's result view but driven by Firestore data. Includes a delete confirmation flow.

### Depends On

- Group 4 — History list (so the link target exists).
- Group 1 — Repository (`getCurrentUserParsingRecordById`, `deleteCurrentUserParsingRecord`).

### Files Likely Touched

- `src/features/parsing-history/components/parsing-detail-view.tsx` (new) — composes the four-tab read-only view, accepts a `ParsingRecord`.
- `src/features/parsing-history/components/delete-parsing-record-dialog.tsx` (new) — `AlertDialog` confirmation.
- `src/features/parsing-history/hooks/use-delete-parsing-record-with-redirect.ts` (new) — wraps `useDeleteParsingRecord` and `useNavigate()` so deletion returns to `/history` on success.
- `src/pages/parsing-detail-page.tsx` (new) — page-level composition.
- `src/app/router.tsx` — replace `historyPlaceholder` at `/history/:parsingId` with `<ParsingDetailPage />`.
- `src/features/parser/components/parser-result-view.tsx` — accept an optional `readOnly` prop and a `defaultTabKey` prop so the detail page can reuse it. (Re-export from `parser/components`.) If the existing API already supports the read-only case (no mutation hooks wired), the change is a one-line prop default.
- `src/features/parsing-history/index.ts` — re-export new components.

### Checklist

- [ ] Confirm `ParserResultView` (Phase 5) can render a `ParserResult` without depending on `useParserDraftStore`. If it currently reads from the store, refactor it to accept a `result` prop and only consult the store when `result` is `undefined`.
- [ ] Implement `ParsingDetailView`:
  - [ ] Renders the record title and metadata (`code`, `createdAt`, `updatedAt`).
  - [ ] Renders `ParserResultView` with `result={record.aggregatedRows ? fullResult : ... }` — i.e., rehydrate the full `ParserResult` from the stored fields (`rawGroups`, `aggregatedRows`, `trace`, `summary`, `warnings`) before passing it to the result view.
  - [ ] Adds a "Delete record" `Button` (`variant="destructive"`) in the header.
- [ ] Implement `DeleteParsingRecordDialog` — `AlertDialog` with the exact copy "Delete this record? This action cannot be undone." Two buttons: "Cancel" and "Delete" (destructive). Calls `onConfirm` then closes.
- [ ] Implement `useDeleteParsingRecordWithRedirect(uid, id)`:
  - [ ] Calls `useDeleteParsingRecord(uid)`.
  - [ ] Wraps `mutate` to also call `navigate("/history")` on success.
- [ ] Implement `ParsingDetailPage`:
  - [ ] Reads `uid` from `useAuth()` and `parsingId` from `useParams()`.
  - [ ] If `uid` is missing → redirect to `/login` (defensive — `ProtectedRoute` should already gate, but be explicit).
  - [ ] Calls `useParsingHistoryDetail(uid, parsingId)`.
  - [ ] Renders `LoadingState` while `isLoading`, `ErrorAlert` on `isError`, "Record not found" empty state when `isSuccess && data == null`, `ParsingDetailView` otherwise.
  - [ ] Mounts `DeleteParsingRecordDialog` at the bottom of the page.
- [ ] Update `src/app/router.tsx` to wire `<ParsingDetailPage />` into `/history/:parsingId`.
- [ ] Add a smoke test (Vitest + Testing Library) for `ParsingDetailPage`:
  - [ ] Renders `LoadingState` while the query is pending.
  - [ ] Renders "Record not found" when the query resolves to `null`.
  - [ ] Renders `ParsingDetailView` when the query resolves to a record.
  - [ ] Clicking "Delete record" → confirm → navigates to `/history` and triggers the mutation.

### Verification

- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test -- src/features/parsing-history/ src/pages/` passes.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.

### Exit Criteria

- [ ] `/history/:parsingId` renders the saved result through the existing `ParserResultView`.
- [ ] Deleting a record removes it from the list (cache invalidation works) and navigates to `/history`.
- [ ] Cross-user access (typing a stranger's `parsingId` in the URL) shows the "Record not found" state because Firestore rules reject the read at the SDK level; the page does not crash.
- [ ] No Firestore SDK import leaks into `src/pages/`.

### Suggested Commit

`feat(history): add history detail page with delete confirmation`

---

## Group 6 — Phase closeout (ROADMAP, README, security review, browser smoke)

### Purpose

Mark Phase 6 complete only after the four open MVP acceptance items, the 24-item Phase 6 checklist, and the 6-item exit criteria all pass. Update documentation and run the security-review pass requested in AGENTS.md.

### Depends On

- Groups 1–5.

### Files Likely Touched

- `ROADMAP.md` — flip all Phase 6 items from `[ ]` to `[x]`, replace the deferred `Phase 4` cross-references that no longer apply, and add a `Phase 6 Verification` block.
- `README.md` — update the "Status" section ("Active phase: Phase 6 — Firestore Parsing History"), update the "Phase 2 Routes" section to drop the placeholders, add a new "Phase 6 Parsing History" section with the verification recipe.
- `.logs/phase-6-audit.md` (new) — produced by `/audit-phase 6` if the user runs it; this group only references the audit.
- `tests/e2e/parsing-history.spec.ts` (new) — Playwright E2E that:
  - [ ] Registers and signs in (Firebase Auth Emulator).
  - [ ] Opens `/parsing/new`, runs the default H1 sample, clicks Save, fills the title, confirms.
  - [ ] Navigates to `/history`, asserts the new record appears.
  - [ ] Opens the detail, asserts the four tabs render.
  - [ ] Clicks Delete, confirms, returns to `/history`, asserts the record is gone.
  - [ ] Signs out, signs in as a second user, asserts User B cannot see User A's records.

### Checklist

- [ ] All 24 Phase 6 checklist items are checked.
- [ ] All 6 Phase 6 exit criteria are checked.
- [ ] Four MVP acceptance items flipped from `[ ]` to `[x]`: "User can save result to Firestore", "User can view parsing history", "User can open saved parsing detail", "User can delete saved record".
- [ ] `ROADMAP.md` `Status` and `Active phase` updated.
- [ ] `README.md` updated with the Phase 6 verification recipe.
- [ ] A Playwright E2E test (or a manual-browser verification log under `.logs/`) confirms cross-user isolation end to end.
- [ ] `firestore.rules` audit passes (run `npx skills audit firestore-security-rules` if installed, or `cat firestore.rules` and confirm the `isOwner` predicate covers the four CRUD verbs — it already does).
- [ ] `npm run format` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test`: passed (target: existing 109 passing + ~25 new Phase 6 tests)
- [ ] `npm run build`: passed
- [ ] `npm run test:e2e -- parsing-history`: passed (against Firebase Emulator Suite)
- [ ] manual Firebase Auth + Firestore Emulator verification: documented in `README.md`
- [ ] manual browser verification: blocked or passed per the user's environment

### Exit Criteria

- [ ] Phase 6 is complete when the audit file at `.logs/phase-6-audit.md` records every checklist + exit-criterion item as satisfied (or when the user runs `/audit-phase 6` and confirms).
- [ ] The four previously open MVP acceptance items are all `[x]`.
- [ ] The recommended next phase is **Phase 7 — Dashboard and Client Demo Polish**.

### Suggested Commit

`docs(roadmap): mark phase 6 firestore parsing history complete`

---

# Parallelization Notes

## Safe parallel read-only work

- Auditing `src/features/parser/components/parser-result-view.tsx` to confirm it can render from a prop (Group 5 prep).
- Auditing the shared `LoadingState` / `ErrorAlert` exports in `src/components/shared/` (Group 4 prep).
- Auditing `src/features/auth/lib/auth-context.ts` to confirm the `User` shape and `uid` access pattern (Group 1 prep).
- Auditing `src/lib/firebase/firebase.ts` to confirm the emulator wiring is idempotent (Group 1 prep).

## Must remain sequential

- Group 1 → Group 2 (hooks cannot import from a module that does not exist).
- Group 2 → Group 3 (Save card depends on `useSaveParsingRecord`).
- Group 2 → Group 4 (history list depends on `useParsingHistoryList`).
- Group 2 → Group 5 (detail page depends on `useDeleteParsingRecord`).
- Group 4 → Group 5 (detail page can be developed in parallel with list page only if the read-only `ParserResultView` refactor is completed first; otherwise serialize).
- Group 3, Group 4, Group 5 can be implemented in parallel **after** Group 2 lands, **provided** the `ParserResultView` refactor in Group 5 is extracted into a tiny Group 0 prep PR (or merged into Group 5 itself).
- Group 6 is strictly last.

## Recommended Starting Group

- **Group 1 — Parsing-records Firestore repository.** It is the only group with no upstream dependency inside the phase, and every later group imports from it. Starting here lets the rest of the phase fan out in parallel after Group 2.
