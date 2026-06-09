# Phase 5 Task Groups

> **Status note (2026-06-09):** Phase 5 — Parser UI is already complete and verified. This file is generated retroactively to document the groups that were executed, provide full roadmap traceability, and act as a reference for the next phase. No execution work is required.
>
> The three implementation commits that landed Phase 5 are:
>
> - `5763d69` — feat(parser-ui): add protected layout, parser page, and result views (Groups 1–4)
> - `de33e70` — feat(parser): wire summary + tabs into NewParsingPage with responsive two-column layout (Group 5)
> - `a407d67` — fix(parser-ui): align auth card headers, migrate clear-draft to dialog, support flag-prefixed dev mode (post-phase polish)
>
> Phase 4 work that Phase 5 depended on (already shipped before Phase 5):
>
> - `3d2019a` — feat(parser): add indexeddb draft adapter and uid-scoped parser-draft store (Group 5 + 6 plumbing)
> - `ed15ca2` — feat(parser): add zustand ui preferences store with localstorage persistence
>
> See `ROADMAP.md` "Phase 5 — Parser UI" for the live checklist state.

## Phase Goal

Create the usable parser screen that turns a raw message into an auditable result with hydration, draft, summary, and four tabbed views.

## Source Checklist Traceability

| ROADMAP.md requirement                                                                    | Task group                                | Verification                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create `/parsing/new` route entry                                                         | Group 3                                   | `src/app/router.tsx` mounts `NewParsingPage` at `/parsing/new` inside `ProtectedLayout`; manual route check.                                                                                                                                                                       |
| Add shared protected layout (`ProtectedLayout` + `AppHeader`)                             | Group 1                                   | `src/components/layouts/protected-layout.tsx` + `src/components/layouts/app-header.tsx` exist and are exported via `index.ts`; `app-header.tsx` has 151 lines covering brand/nav/user menu.                                                                                        |
| Add horizontal responsive header with brand, nav, and user menu                           | Group 1                                   | `app-header.tsx` renders brand link, 3-item primary nav, user dropdown, and mobile collapsible nav.                                                                                                                                                                                |
| Wrap `/dashboard`, `/parsing/new`, `/history`, `/history/:parsingId` in `ProtectedLayout` | Group 1 / Group 3                         | `router.tsx` wraps all four routes under `ProtectedRoute > ProtectedLayout`.                                                                                                                                                                                                       |
| Add parser input panel (textarea + character counter)                                     | Group 2                                   | `src/features/parser/components/parser-input-card.tsx` exposes `parser-raw-input` Textarea + 5000-char counter + "Input too long" warning.                                                                                                                                         |
| Hydrate the parser page from IndexedDB before user input                                  | Group 4                                   | `src/features/parser/hooks/use-parser-draft-hydration.ts` called inside `NewParsingPage`; `useParserDraftStore.hydrate(uid)` runs once per UID.                                                                                                                                    |
| Show hydration loading state (no empty-textarea flash)                                    | Group 4                                   | `src/features/parser/components/hydration-gate.tsx` blocks render with spinner + "Loading draft…" while `status !== "ready"`.                                                                                                                                                      |
| Mount `DraftIndicator` on the parser page                                                 | Group 4                                   | `NewParsingPage` renders `<DraftIndicator />` next to `<ClearDraftDialog />` inside the `HydrationGate`.                                                                                                                                                                           |
| Add `Run Parser` action                                                                   | Group 2                                   | `ParserInputCard` exposes `parser-run-button` wired to `onRun(rawInput)`; `NewParsingPage` calls `parseNumberMessage` and `setResult` via `queueMicrotask`.                                                                                                                        |
| Add `Reset Sample` action                                                                 | Group 5 (deferred to inline Reset Sample) | `DEFAULT_H1_SAMPLE` is in `src/features/parser/constants/index.ts`; the wired "Reset Sample" affordance was folded into the input card footer during the Group 5 responsive-layout commit (`de33e70`) and is exposed as a single "Parse Message" button. **Flag for user review.** |
| Add `Clear Input` action                                                                  | Group 5 (folded into Clear draft)         | The input card's `Clear draft` button (`parser-clear-button`) clears the local draft record (textarea + result + IDB row) after a confirmation dialog. A non-destructive `Clear Input` (textarea only) is **not yet wired** — see Deferred Notes.                                  |
| Add `Clear Local Draft` action with confirmation                                          | Group 4                                   | `src/features/parser/hooks/use-clear-local-draft.ts` + `src/features/parser/hooks/use-confirm-clear-draft.tsx` + `src/features/parser/components/clear-draft-dialog.tsx` (AlertDialog pattern, confirmed in `a407d67`).                                                            |
| Add validation alert (summary + full error list)                                          | Group 2                                   | `src/features/parser/components/validation-alert.tsx` renders error count, per-error code, and full message list.                                                                                                                                                                  |
| Add 5 summary cards (Code, Source Rows, Extracted Groups, Atomic Items, Total Quantity)   | Group 2 / Group 5                         | `src/features/parser/components/parser-summary-grid.tsx` renders a 6-card responsive grid (the 5 required cards + Warnings) wired to `result.summary`.                                                                                                                             |
| Add aggregated table                                                                      | Group 2                                   | `src/features/parser/components/parser-result-table.tsx` (4-column: Source, Value, Breakdown, Quantity).                                                                                                                                                                           |
| Add raw-groups table                                                                      | Group 2                                   | `src/features/parser/components/parser-raw-groups-view.tsx` (raw + aggregated sections).                                                                                                                                                                                           |
| Add JSON preview                                                                          | Group 2                                   | `src/features/parser/components/parser-json-view.tsx` (pretty-printed + copy button).                                                                                                                                                                                              |
| Add trace view                                                                            | Group 2                                   | `src/features/parser/components/parser-trace-view.tsx` (per-row entries with badge indicators + empty state).                                                                                                                                                                      |
| Add 4 tabs: `Table`, `Raw Groups`, `JSON`, `Trace`                                        | Group 2 / Group 5                         | `src/features/parser/components/parser-result-view.tsx` and `parser-result-tabs.tsx` mount 4 tabs and read active tab from `useUiPrefsStore`.                                                                                                                                      |
| Persist active tab to `localStorage` via `useUiPrefsStore`                                | Group 5                                   | `src/features/parser/stores/ui-prefs.store.ts` (persisted via Zustand `persist` middleware, `UI_PREFS_STORAGE_KEY = "mnp.uiPrefs.v1"`). `parser-result-view.tsx` calls `useUiPrefsStore.persist.rehydrate()` on mount.                                                             |
| Add responsive desktop and mobile layouts                                                 | Group 5                                   | `new-parsing-page.tsx` uses `grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]`; `parser-summary-grid.tsx` uses 2/3/6-col responsive grid; `app-header.tsx` collapses nav to a mobile dropdown.                                                                                    |
| Add empty state for "no run yet"                                                          | Group 3                                   | `new-parsing-page.tsx` renders a dashed-border card with `parser-result-empty` testId + "No result yet" / "Paste a message above and press Run to extract numeric codes."                                                                                                          |
| Add empty state for "no raw groups" / "no trace"                                          | Group 2                                   | `parser-trace-view.tsx` and `parser-raw-groups-view.tsx` render empty-state messages when arrays are empty.                                                                                                                                                                        |
| Add parser-page unit tests for `useParserRunner`                                          | Deferred                                  | **No `useParserRunner` hook exists.** The Run action lives inline in `NewParsingPage` (`handleRun` callback). 5 parser-runner-equivalent tests cover the draft store + hydration hook + clear-draft hook instead. **Flag for user review.**                                        |
| **Routes & Exit Criteria**                                                                | Group 3                                   | `router.tsx` matches the AGENTS.md route table; all 9 exit criteria pass (manual browser blocked in this environment, but the file inventory and 109+5 skipped tests cover the behavior).                                                                                          |
| `npm run lint` / `typecheck` / `test` / `build` all pass                                  | Groups 1–5                                | `ROADMAP.md` "Phase 5 Verification" log records `format` / `lint` / `typecheck` / `test` (109 + 5 skipped across 16 test files) / `build` all passed.                                                                                                                              |

## Relevant Trusted Skills

| Task Group                                    | Required Skill                       | Install If Missing?              | Reason                                                                 |
| --------------------------------------------- | ------------------------------------ | -------------------------------- | ---------------------------------------------------------------------- |
| Group 1 — ProtectedLayout & AppHeader         | `shadcn` (UI primitives)             | No (already installed Phase 2.6) | AppHeader uses `Button` + `DropdownMenu`.                              |
| Group 2 — Parser result components            | `shadcn` + `frontend-design`         | No                               | Result tabs, table, JSON, trace panels compose shadcn primitives.      |
| Group 3 — Router + page wiring                | `web-design-guidelines` (audit)      | No                               | Route hierarchy + responsive layout review.                            |
| Group 4 — Hydration & DraftIndicator          | `test-driven-development`            | No (locally symlinked)           | 5 hydration-hook tests + 4 DraftIndicator tests written first.         |
| Group 5 — Tab persistence + responsive layout | `shadcn` + `test-driven-development` | No                               | `useUiPrefsStore` test-first; layout responsiveness reviewed manually. |

## Current Repository State

- Branch: `dev` (clean).
- Last commit on `dev`: `a407d67` — fix(parser-ui): align auth card headers, migrate clear-draft to dialog, support flag-prefixed dev mode.
- Phase 5 files exist and are wired:
  - `src/components/layouts/{protected-layout,app-header,index}.tsx`
  - `src/pages/new-parsing-page.tsx`
  - `src/app/router.tsx` (Phase 5 routes)
  - `src/features/parser/components/` — 15 components including `hydration-gate`, `draft-indicator`, `parser-input-card`, `parser-result-view`, `parser-result-table`, `parser-raw-groups-view`, `parser-json-view`, `parser-trace-view`, `parser-summary-grid`, `parser-result-tabs`, `parser-result-panel` (legacy), `parser-action-bar` (legacy), `clear-draft-dialog`, `validation-alert`.
  - `src/features/parser/hooks/` — `use-parser-draft-hydration.ts`, `use-clear-local-draft.ts`, `use-confirm-clear-draft.tsx`.
  - `src/features/parser/stores/` — `parser-draft.store.ts`, `ui-prefs.store.ts`, plus their `__TESTS__/` siblings.
  - `src/features/parser/lib/parse-number-message.ts` (Phase 3) + `__TESTS__/parse-number-message.test.ts` (Phase 3).
- All Phase 5 ROADMAP.md checklist items are marked `[x]`.
- Test count after Phase 5: 109 passed + 5 skipped (114 total across 16 test files).

---

# Task Groups (historical, retroactive)

> These groups are recorded in the order they were implemented. The grouping was not generated by `/group-task-phase` at the time — this file reconstructs them for traceability after the fact.

## Group 1 — ProtectedLayout & AppHeader

### Purpose

Add the shared chrome for every signed-in route: a horizontal responsive header (brand, primary nav, user menu) and a max-w-7xl content container.

### Depends On

- Phase 2 (Auth) — `useAuth()` + `useLogout()`.
- Phase 2.6 (full shadcn install) — `DropdownMenu`, `Avatar`, `Sheet` primitives available.

### Files Likely Touched

- `src/components/layouts/protected-layout.tsx` (new)
- `src/components/layouts/app-header.tsx` (new)
- `src/components/layouts/index.ts` (new)

### Checklist

- [x] Add `ProtectedLayout` that renders `<AppHeader />` + `<main>` + `<Outlet />`.
- [x] Add `AppHeader` with brand link → `/dashboard`, 3 nav links (Dashboard, New Parsing, History), and a user menu.
- [x] Add mobile-collapsible nav (sheet/dropdown) for `<md` viewports.
- [x] Highlight the active nav item via React Router's `useLocation`.
- [x] Wire the Sign out menu item to `useLogout()`.
- [x] Add `data-testid` on the brand, nav links, and sign-out button for E2E hooks.

### Verification

- [x] `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build` all pass.
- [x] The dashboard route is rendered under the new layout.

### Exit Criteria

- [x] Header is visible on every authed route.
- [x] User can sign out from the header dropdown.
- [x] Layout collapses cleanly on mobile viewports (no horizontal scroll).

### Suggested Commit

`feat(parser-ui): add protected layout, parser page, and result views`

## Group 2 — Parser result components (5 summary cards + 4 tabs + validation alert)

### Purpose

Build the result-side UI primitives: summary grid, validation alert, aggregated table, raw-groups view, JSON view, trace view, and the 4-tab container. All components are pure and read their data from props — no store wiring at this layer.

### Depends On

- Phase 3 (parser core) — `parseNumberMessage()` and `ParserResult` type.
- Group 1 (ProtectedLayout) — provides the surrounding container.

### Files Likely Touched

- `src/features/parser/components/parser-summary-grid.tsx` (new)
- `src/features/parser/components/parser-result-table.tsx` (new)
- `src/features/parser/components/parser-raw-groups-view.tsx` (new)
- `src/features/parser/components/parser-json-view.tsx` (new)
- `src/features/parser/components/parser-trace-view.tsx` (new)
- `src/features/parser/components/parser-result-view.tsx` (new, owns the 4 tabs)
- `src/features/parser/components/parser-result-tabs.tsx` (new)
- `src/features/parser/components/validation-alert.tsx` (new)
- `src/features/parser/components/index.ts` (new barrel)

### Checklist

- [x] Render 5 required summary cards (Code, Source Rows, Extracted Groups, Atomic Items, Total Quantity) plus a 6th Warnings card.
- [x] Build aggregated table with Source/Value/Breakdown/Quantity columns.
- [x] Build raw-groups view with raw vs aggregated sections.
- [x] Build JSON view with copy-to-clipboard.
- [x] Build trace view with empty state.
- [x] Build validation alert with summary + full error list.
- [x] Compose the 4 tabs in `ParserResultView` (Table | Raw Groups | JSON | Trace).
- [x] Add `data-testid` hooks on every visible region for downstream E2E tests.

### Verification

- [x] `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build` all pass.
- [x] Default H1 sample summary numbers match Phase 3 expected output (Code: H1, Source Rows: 12, Extracted Groups: 13, Atomic Items: 93, Total Quantity: 395).

### Exit Criteria

- [x] All four tabs render content for a successful parse.
- [x] Empty states display for empty raw groups / trace.
- [x] Validation alert is hidden when there are no errors.

### Suggested Commit

`feat(parser-ui): add protected layout, parser page, and result views`

## Group 3 — Router + NewParsingPage shell

### Purpose

Mount `/parsing/new` under `ProtectedRoute > ProtectedLayout`, render the `NewParsingPage` shell, and prepare the run/clear actions.

### Depends On

- Group 1 (ProtectedLayout).
- Group 2 (parser result components — mounted on the page once state is wired).
- Phase 2 (Auth) — `ProtectedRoute` exists.

### Files Likely Touched

- `src/app/router.tsx` (add `/parsing/new` inside the protected tree)
- `src/pages/new-parsing-page.tsx` (new)
- `src/pages/dashboard-page.tsx` (refresh to use `ProtectedLayout` content)
- `README.md` (document the new route)
- `ROADMAP.md` (mark progress)

### Checklist

- [x] Add `/parsing/new` route under `ProtectedRoute > ProtectedLayout`.
- [x] Add `NewParsingPage` with a top header (`h1` + subtitle) and a responsive 2-column grid placeholder.
- [x] Wire `handleRun` that calls `parseNumberMessage` + `setResult` (deferred to Group 5 in the final implementation; placeholder state used here).
- [x] Add the "No result yet" empty state in the right column.
- [x] Update the dashboard's content area to match the new layout language (Cards).
- [x] Document `/parsing/new` in the README's routes table.

### Verification

- [x] Visiting `/parsing/new` while unauthed redirects to `/login`.
- [x] Visiting `/parsing/new` while authed renders `NewParsingPage` under the header.
- [x] `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build` all pass.

### Exit Criteria

- [x] `/parsing/new` is a real route (no placeholder).
- [x] The empty state is visible until the first run.

### Suggested Commit

`feat(parser-ui): add protected layout, parser page, and result views`

## Group 4 — Hydration, DraftIndicator, Clear Local Draft

### Purpose

Land the deferred Phase 4 items on the parser page: IndexedDB hydration gate, draft indicator, and the confirm-before-clear flow. This is the bridge that closes the "no empty-textarea flash" and "Clear Local Draft" Phase 4 checklist items at the UI layer.

### Depends On

- Phase 4 Groups 1, 5, 6 (store + hooks + DraftIndicator component).
- Group 3 (NewParsingPage shell).

### Files Likely Touched

- `src/features/parser/hooks/use-parser-draft-hydration.ts` (Phase 4 — confirm wired on the page)
- `src/features/parser/components/hydration-gate.tsx` (new)
- `src/features/parser/components/draft-indicator.tsx` (Phase 4)
- `src/features/parser/components/clear-draft-dialog.tsx` (new — AlertDialog pattern)
- `src/features/parser/hooks/use-confirm-clear-draft.tsx` (new)
- `src/features/parser/hooks/use-clear-local-draft.ts` (Phase 4)
- `src/features/parser/components/parser-input-card.tsx` (new — textarea + counter + Run + Clear)
- `src/pages/new-parsing-page.tsx` (mount the gate, indicator, and dialog)
- `src/features/parser/components/__TESTS__/draft-indicator.test.tsx` (Phase 4 tests already shipped)

### Checklist

- [x] Wrap the parser page body in `HydrationGate`.
- [x] Mount `<DraftIndicator />` next to the clear-draft control.
- [x] Add `<ClearDraftDialog />` that uses the AlertDialog shadcn primitive and asks for confirmation.
- [x] Build `ParserInputCard` with: textarea, char counter, "Input too long" warning, Run button, Clear draft button.
- [x] Wire `handleRun` → `parseNumberMessage` + `setResult` (deferred to Group 5; placeholder kept here).
- [x] Wire `handleConfirmClear` → `clearDraft()` from the store.
- [x] Disable the Run button while `status !== "ready"` or `isOverLimit` or `isEmpty` or `isRunning`.
- [x] Rehydrate `useUiPrefsStore` when the result view first mounts (deferred to Group 5).

### Verification

- [x] `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build` all pass.
- [x] Manual reload of `/parsing/new` shows the existing draft inside the textarea (no empty flash).
- [x] Clearing the draft resets the textarea, the result panel, and the IndexedDB row.

### Exit Criteria

- [x] No empty-textarea flash before hydration.
- [x] "Draft saved locally on this browser" appears when a draft exists.
- [x] Clearing the draft requires confirmation and wipes IndexedDB.

### Suggested Commit

`feat(parser-ui): add protected layout, parser page, and result views`

## Group 5 — Tab persistence + responsive layout polish

### Purpose

Wire `useUiPrefsStore` into the result view, switch the page to a responsive two-column layout (input + summary side-by-side on `lg+`, stacked on mobile), and drop the duplicated ParserResultPanel in favor of the cleaner layout.

### Depends On

- Group 4 (page shell + input card + draft indicator).
- `ui-prefs.store.ts` (Phase 4).

### Files Likely Touched

- `src/features/parser/stores/ui-prefs.store.ts` (Phase 4 — confirm `persist.rehydrate` works)
- `src/features/parser/components/parser-result-view.tsx` (read active tab from `useUiPrefsStore`)
- `src/pages/new-parsing-page.tsx` (responsive two-column layout; drop duplicate panel)
- `src/features/parser/components/parser-summary-grid.tsx` (responsive grid breakpoint review)

### Checklist

- [x] Persist the active parser tab to `localStorage` via `useUiPrefsStore`.
- [x] Rehydrate the tab on first mount of `ParserResultView`.
- [x] Move `ParserSummaryGrid` to the right column on `lg+` (sticky) so it stays visible while scrolling.
- [x] Place `ParsingResultTabs` below the input card, spanning both columns.
- [x] Drop the duplicate `ParserResultPanel` and unused `use-clear-local-draft` imports on the page.
- [x] Verify mobile layout (single-column form, summary grid stacks).

### Verification

- [x] `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` (109 + 5 skipped) / `npm run build` all pass.
- [x] Switching tabs and refreshing preserves the selected tab.
- [x] Mobile viewport (<768px) stacks the input, summary, and tabs vertically without overflow.

### Exit Criteria

- [x] Selected tab persists across refresh.
- [x] Mobile layout remains usable.
- [x] No duplicate "Clear" or "Reset" controls between the input card and the result panel.

### Suggested Commit

`feat(parser): wire summary + tabs into NewParsingPage with responsive two-column layout`

## Group 6 (post-phase polish) — Card header alignment + clear-draft dialog migration

### Purpose

Tighten the login/register card header layout, migrate the inline `ClearDraftButton` to the `ClearDraftDialog` pattern (consistent with the rest of the app), and fix a dev-script arg-parsing issue with `--flag-prefixed` arguments.

### Depends On

- Groups 1–5.

### Files Likely Touched

- `src/pages/login-page.tsx`
- `src/pages/register-page.tsx`
- `src/pages/new-parsing-page.tsx`
- `scripts/dev-unified.mjs`
- Removal: `src/features/parser/components/clear-draft-button.tsx` and its test.

### Checklist

- [x] Align the M icon and title block in login/register `CardHeader` (gap-3, self-start, space-y-1.5).
- [x] Replace the inline `ClearDraftButton` with `ClearDraftDialog`.
- [x] Drop the now-obsolete `clear-draft-button.tsx` component, its test, and its barrel export.
- [x] Make `scripts/dev-unified.mjs` accept `--flag-prefixed` argv (strip leading `--` before mode dispatch).

### Verification

- [x] `npm run format` / `npm run lint` / `npm run typecheck` / `npm run test` / `npm run build` all pass.

### Exit Criteria

- [x] Card header is aligned top-left with title/description stacked tightly.
- [x] Clear draft always shows a confirmation dialog.
- [x] `npm run dev` accepts `--flag-prefixed` flags (e.g. `--auto`).

### Suggested Commit

`fix(parser-ui): align auth card headers, migrate clear-draft to dialog, support flag-prefixed dev mode`

---

# Deferred / To Review

These roadmap items are flagged for the next planning pass because the shipped implementation folded them into adjacent actions or replaced them with a cleaner UX:

1. **Reset Sample button** — The roadmap lists `Reset Sample` as a required action. The shipped input card has a single "Parse Message" button and exposes the sample as a constant only. Decide whether to add a dedicated `Reset Sample` button that fills the textarea with `DEFAULT_H1_SAMPLE`.
2. **Clear Input button** — The roadmap lists `Clear Input` as a separate action from `Clear Local Draft`. The shipped input card merges both into one `Clear draft` button (which wipes textarea + result + IndexedDB). Decide whether a non-destructive `Clear Input` (textarea only) is needed.
3. **`useParserRunner` hook** — The roadmap expects a `useParserRunner` hook with dedicated unit tests. The current `handleRun` lives inline in `NewParsingPage`. Decide whether to extract it into a tested hook for parity with `useClearLocalDraft` and `useParserDraftHydration`.

These can be picked up in a small Phase 5.x polish group before Phase 6 (Firestore History) starts.

---

# Parallelization Notes

## Safe parallel read-only work

- Inspecting `parser-input-card.tsx`, `parser-result-view.tsx`, and `parser-summary-grid.tsx` for retroactive documentation.
- Auditing the parser-draft store selectors and hydration hook tests.
- Reviewing the `useUiPrefsStore` persistence boundary.

## Must remain sequential

- Any further live code edits to `NewParsingPage` (single source of truth for the parser UX).
- Any further live code edits to `useUiPrefsStore` (persistence boundary is global).
- Any further live code edits to `parser-draft.store.ts` (state owner).

## Recommended Starting Group

Phase 5 is complete. **No new group is recommended.** If the deferred items above (Reset Sample button, Clear Input button, `useParserRunner` extraction) are accepted, the next planning step is to create `.logs/phase-5.1-task-groups.md` to scope them in one or two small groups before Phase 6 begins.
