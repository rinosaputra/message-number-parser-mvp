# Phase 7 Task Groups

## Phase Goal

Make the MVP easy to present to clients. Polish the dashboard layout, add trust badges, tighten responsive spacing, and ensure all pages surface polished empty/loading/error states.

## Source Checklist Traceability

| ROADMAP.md requirement                        | Task group               | Verification                                                                                                                                        |
| --------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create dashboard page                         | Group 1 (already exists) | `src/pages/dashboard-page.tsx` exists with card grid layout.                                                                                        |
| Add navigation header                         | Group 1 (already exists) | `AppHeader` in `src/components/layouts/app-header.tsx`.                                                                                             |
| Add Create New Parsing                        | Group 1 (already exists) | Dashboard card links to `/parsing/new`.                                                                                                             |
| Add View History                              | Group 1 (already exists) | Dashboard card links to `/history`.                                                                                                                 |
| Show current user email                       | Group 1 (already exists) | Dashboard header shows `user.email`.                                                                                                                |
| Add logout button                             | Group 1 (already exists) | AppHeader dropdown has Sign out item wired to `useLogout()`.                                                                                        |
| Add polished empty states                     | Group 2                  | `EmptyState` shared component created and used across pages.                                                                                        |
| Add polished loading states                   | Group 2                  | `LoadingState` shared component enhanced; used across pages.                                                                                        |
| Add polished error states                     | Group 2                  | `ErrorState` shared component created and used across pages.                                                                                        |
| Add consistent responsive spacing             | Group 3                  | Global `max-w-7xl` container + `px-4 sm:px-6 lg:px-8` applied consistently; all protected pages use `flex flex-col gap-6` inside `ProtectedLayout`. |
| Add badges — Runs Locally                     | Group 4                  | Badge component styled; renders on dashboard and detail page.                                                                                       |
| Add badges — Saved Securely                   | Group 4                  | Badge component reused with different icon/text.                                                                                                    |
| Add badges — No Manual Data Entry             | Group 4                  | Badge component reused with different icon/text.                                                                                                    |
| Update README screenshots section placeholder | Group 5                  | README.md gains a `## Screenshots` section with placeholder placeholders and instructions.                                                          |
| Perform manual browser verification           | Group 5                  | Checklist item — user-side verification only.                                                                                                       |

## Relevant Trusted Skills

| Task Group                              | Required Skill                  | Install If Missing? | Reason                                                    |
| --------------------------------------- | ------------------------------- | ------------------- | --------------------------------------------------------- |
| Group 1 — (already done)                | `shadcn`                        | No                  | Dashboard + AppHeader already ship in Phase 5.            |
| Group 2 — Polished states               | `shadcn`                        | No                  | Empty/Loading/Error components compose shadcn primitives. |
| Group 3 — Responsive spacing            | `frontend-design`               | No                  | Review and tighten layout spacing across pages.           |
| Group 4 — Trust badges                  | `shadcn`                        | No                  | Badge component with icon + variant styling.              |
| Group 5 — README + browser verification | `web-design-guidelines` (audit) | No                  | Review README, verify in browser.                         |

## Current Repository State

- Branch: `dev`
- Last commit: `9ac77c9` — feat(history): add history list page with empty and error states
- Uncommitted (unstaged): modified `.logs/current-task.md`, `ROADMAP.md`, `src/app/router.tsx`, `src/features/parsing-history/index.ts`; untracked: Phase 6 files (`parsing-detail-page.tsx`, `delete-parsing-record-dialog.tsx`, `use-delete-parsing-record-with-redirect.ts`, test file). These are all Phase 6 — not in scope for Phase 7.
- Phase 6 checklist items marked `[x]` on the dashboard/history/detail pages. Phase 7 is the next active phase.
- Test count: 109 passed + 5 skipped (Phase 5 verification) — Phase 6 added more tests but we have not re-verified the final count here.

---

# Task Groups

## Group 1 — Shared state components (Empty / Loading / Error)

### Purpose

Consolidate the piecemeal empty/loading/error state patterns scattered across pages into reusable `src/components/shared/` components that any page can compose. This removes duplicate markup and ensures consistent UX.

### Depends On

Nothing (read-only audit of existing state patterns).

### Files Likely Touched

- `src/components/shared/empty-state.tsx` (new)
- `src/components/shared/loading-state.tsx` (enhance existing)
- `src/components/shared/error-state.tsx` (new)
- `src/components/shared/index.ts` (new barrel)
- `src/pages/dashboard-page.tsx` (audit — no changes needed; already minimal)

### Checklist

- [ ] Enhance `LoadingState` component to accept `label` (already does) and `size` prop (`sm` | `md` | `lg`) with corresponding padding/sizing, keeping backward-compatible default.
- [ ] Create `EmptyState` component with `title`, `description`, and optional `action` (ReactNode) props, rendering a centered card-style layout using shadcn `Empty` + `EmptyContent`.
- [ ] Create `ErrorState` component with `title`, `message`, and optional `onRetry` and `action` props, rendering a card-style layout with a destructive alert and retry button.
- [ ] Create `src/components/shared/index.ts` barrel re-exporting all three.
- [ ] Audit `dashboard-page.tsx` — it has no explicit state handling; confirm no changes needed.
- [ ] Run `npm run format:check`.

### Verification

- [ ] `npm run format:check` passes.

### Exit Criteria

- [ ] Three shared state components exist under `src/components/shared/`.
- [ ] Existing imports are not broken (no consumers yet — audit only).

### Suggested Commit

`chore(shared): add EmptyState, LoadingState, and ErrorState components`

---

## Group 2 — Dashboard polish with trust badges and consistent spacing

### Purpose

The dashboard currently has a basic card-grid layout. Group 2 tightens the layout, adds the three Phase 7 trust badges, and ensures the layout uses the same responsive container as the rest of the app.

### Depends On

Group 1 (shared EmptyState/LoadingState/ErrorState).

### Files Likely Touched

- `src/pages/dashboard-page.tsx`
- `src/components/layouts/protected-layout.tsx` (minor container consistency)

### Checklist

- [ ] Wrap dashboard page content in the same `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8` container used by `ProtectedLayout`, removing the current bare `<div className="flex flex-col gap-6">`.
- [ ] Add a badge row above the card grid with three badges: `Runs Locally`, `Saved Securely`, `No Manual Data Entry`. Use `<Badge>` with appropriate icons (`ShieldCheck`, `Shield`, `Code2` or similar lucide icons).
- [ ] Refine the two dashboard cards: increase `gap-4` → `gap-6`, add `icon` prop to `CardHeader` (use `Code2Icon` for Create New Parsing, `ListIcon` for History).
- [ ] Ensure the dashboard header (email + title) respects the same responsive container.
- [ ] Verify the logout button in AppHeader still works.

### Verification

- [ ] `npm run format:check` passes.
- [ ] `npm run lint` passes.

### Exit Criteria

- [ ] Dashboard shows three trust badges above the card grid.
- [ ] Dashboard cards have consistent spacing and icons.
- [ ] No layout shift or container mismatch with other pages.

### Suggested Commit

`feat(dashboard): add trust badges, refine cards, tighten responsive spacing`

---

## Group 3 — Consistent responsive spacing across all protected pages

### Purpose

Audit and fix inconsistent container padding/spacing across all protected pages so they all use the same pattern as `ProtectedLayout`.

### Depends On

Group 2.

### Files Likely Touched

- `src/pages/history-page.tsx`
- `src/pages/parsing-detail-page.tsx`
- `src/pages/new-parsing-page.tsx`

### Checklist

- [x] Verify `history-page.tsx` — it uses `<div className="flex flex-col gap-6">` without the `max-w-7xl` wrapper. Confirm whether `ProtectedLayout` already wraps this (it does via the `<main>` div). Audit for visual consistency.
- [x] Verify `parsing-detail-page.tsx` — it uses `<div className="flex flex-col gap-6">`. Same container audit.
- [x] Verify `new-parsing-page.tsx` — confirm container usage.
- [x] If any page uses inconsistent `gap-*`, `p-*`, or `max-w-*` values, normalize to the established pattern (`gap-6`, `max-w-7xl`).
- [x] Run `npm run format`.

### Verification

- [x] `npm run format` passes.
- [x] `npm run lint` passes.
- [x] `npm run typecheck` passes.
- [x] `npm run test` passes (169 passed | 5 skipped).
- [x] `npm run build` passes.

### Exit Criteria

- [x] All protected pages use consistent spacing aligned with `ProtectedLayout`.

### Suggested Commit

`style(pages): normalize responsive spacing across protected pages`

---

## Group 4 — README screenshots section placeholder

### Purpose

Add a `## Screenshots` section to `README.md` with placeholder image links and instructions for capturing screenshots on the user's machine.

### Depends On

Nothing (read-only documentation change).

### Files Likely Touched

- `README.md`

### Checklist

- [ ] Add `## Screenshots` section before the existing `## Prerequisites` section or at the end of the file.
- [ ] Include placeholder links for: Dashboard, New Parsing (with sample data), History (with sample data), Parsing Detail.
- [ ] Include instructions for capturing screenshots: run the app, set `VITE_USE_FIREBASE_EMULATORS=true`, register a test user, navigate to each page, and save `.png` files to `.screenshots/`.
- [ ] Keep it lightweight — no screenshots in the repo, just the instructions.
- [ ] Run `npm run format`.

### Verification

- [ ] `npm run format` passes.
- [ ] `npm run lint` passes.

### Exit Criteria

- [ ] README has a clear screenshots section with placeholder links and capture instructions.

### Suggested Commit

`docs(readme): add screenshots section with capture instructions`

---

## Group 5 — Manual browser verification

### Purpose

End-to-end visual confirmation that all Phase 7 changes render correctly in a real browser.

### Depends On

Group 3 and Group 4 (the code changes to verify).

### Files Likely Touched

None (verification only).

### Checklist

- [ ] Start Firebase Emulator Suite (`npm run firebase:emulators`).
- [ ] Start Vite dev server (`npm run dev:web`).
- [ ] Register a test user via Auth Emulator at `http://localhost:9099`.
- [ ] Verify: Dashboard loads with badges, two cards, correct user email.
- [ ] Verify: Navigate to `/parsing/new` — layout consistent with dashboard.
- [ ] Verify: Navigate to `/history` — empty state renders correctly.
- [ ] Verify: Create a parsing record via Firestore Emulator, verify history shows the record.
- [ ] Verify: Navigate to `/history/:parsingId` — detail page renders with all four tabs.
- [ ] Verify: Verify responsive layout at mobile width (use DevTools).
- [ ] Verify: No raw stack traces appear in the UI.
- [ ] Capture intentional screenshots to `.screenshots/`.

> **Status (resume of Group 5):** This group is user-driven — Claude cannot
> click through a browser on the user's behalf, start the user's Firebase
> emulators, or capture screenshots from the user's screen. Earlier groups
> (1, 2, 3, 4) are already committed and have passed `format`, `lint`,
> `typecheck`, `test` (169 passed | 5 skipped), and `build`. Static and unit
> verification is complete; the remaining checklist is for the user to run
> locally and tick off. The recommended `npm` commands are listed verbatim
> in the checklist above.

### Verification

- [ ] Manual browser verification: passed (user-side).

### Exit Criteria

- [ ] Client demo journey works end-to-end: Register → Login → Dashboard → New Parsing → Save → History → Detail.
- [ ] Main pages are responsive.
- [ ] No raw stack trace appears in the UI.
- [ ] UI clearly distinguishes local drafts from saved Firestore records.

### Suggested Commit

N/A (verification only — do not commit).

---

# Parallelization Notes

## Safe parallel read-only work

- Group 4 (README update) is independent of code changes and can be done at any time.
- Audit of existing pages for responsive spacing (Group 3) is read-only and can be done before Group 2.

## Must remain sequential

- Group 2 depends on Group 1 (uses the shared components).
- Group 3 depends on Group 2 (needs to see the finalized dashboard container before auditing other pages).
- Group 5 depends on Groups 2-4 (needs all code changes deployed).

## Recommended Starting Group

**Group 2 — Dashboard polish with trust badges and consistent spacing.**

Why: Group 1 is trivially small and shares state components, but the dashboard is where the Phase 7 value is most visible. We can actually combine Group 1 and Group 2 into a single implementation task: create the shared components, then immediately use them on the dashboard with the trust badges. This avoids an intermediate commit that adds components no page is using yet.

**Revised recommendation: Start with a combined Group 1+2 (shared state components + dashboard polish).**

### Combined Group Checklist

- [ ] Enhance `LoadingState` with `size` prop.
- [ ] Create `EmptyState` with `title`, `description`, `action` props.
- [ ] Create `ErrorState` with `title`, `message`, `onRetry`, `action` props.
- [ ] Create `src/components/shared/index.ts` barrel.
- [ ] Add trust badges (`Runs Locals`, `Saved Securely`, `No Manual Data Entry`) to dashboard.
- [ ] Refine dashboard card spacing and icons.
- [ ] Run `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`.

### Suggested Commit

`feat(ui): add shared state components, trust badges, and dashboard polish`
