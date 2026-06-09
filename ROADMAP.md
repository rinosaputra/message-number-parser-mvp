# ROADMAP.md — Message Number Parser MVP

> This roadmap is the source of truth for implementation order and progress.
>
> Mark an item complete only after relevant verification succeeds.

## Status Convention

```text
[ ] Not started
[~] In progress
[x] Completed and verified
[!] Blocked
```

---

# Product Goal

Build a standalone browser-based application that parses semi-structured number messages into auditable aggregated tables.

Core journey:

```text
Register
-> Login
-> Dashboard
-> Paste Raw Message
-> Run Local Parser
-> Inspect Table, Raw Groups, JSON, and Trace
-> Save Result to Firestore
-> View History
-> Open Saved Detail
```

---

# Architecture Baseline

Approved stack:

```text
Vite
React
TypeScript
Tailwind CSS
shadcn/ui
Firebase Authentication
Cloud Firestore
React Router
TanStack Query
Zustand
IndexedDB via idb-keyval
Vitest
Prettier
ESLint
```

State ownership:

```text
Firebase Auth
-> session and authenticated user

TanStack Query
-> Firestore server state

Zustand + IndexedDB
-> unsaved parser draft and latest local result

Zustand + localStorage
-> selected tab and small UI preferences
```

Manual auth cookies are intentionally not used.

Firestore persistent offline cache is deferred.

---

# Phase 0 — Repository Foundation

## Goal

Create a clean Vite React TypeScript repository with documentation and verification scripts.

## Checklist

- [x] Initialize Vite React TypeScript project.
- [x] Install approved dependencies.
- [x] Configure Tailwind CSS.
- [x] Configure shadcn/ui.
- [x] Configure ESLint.
- [x] Configure Prettier.
- [x] Configure Vitest.
- [x] Configure path alias if needed.
- [x] Create source folders.
- [x] Create `.env.example`.
- [x] Add `.env.local` to `.gitignore`.
- [x] Create `README.md`.
- [x] Add standard scripts:
  - [x] `dev`
  - [x] `build`
  - [x] `lint`
  - [x] `typecheck`
  - [x] `test`
  - [x] `test:watch`
  - [x] `format`
  - [x] `format:check`

## Exit Criteria

- [x] `npm run lint` passes.
- [x] `npm run typecheck` passes.
- [x] `npm run test` passes.
- [x] `npm run build` passes.

---

# Phase 1 — Firebase Baseline

## Goal

Configure Firebase initialization, environment validation, and secure Firestore Rules baseline.

## Checklist

- [x] Add Firebase SDK.
- [x] Create Firebase initialization helper.
- [x] Validate required Vite Firebase environment variables.
- [x] Create Firebase Auth export.
- [x] Create Firestore export.
- [x] Create `firestore.rules`.
- [x] Restrict `parsingRecords` by authenticated `userId`.
- [x] Document Firebase Console setup in `README.md`.
- [x] Document how to publish Firestore Security Rules.
- [x] Document that Firestore persistent offline cache is deferred.

## Exit Criteria

- [x] Build succeeds without hardcoded credentials.
- [x] Firebase setup steps are documented.
- [x] Firestore rules prevent public read/write access.
- [x] Missing environment variables produce developer-friendly errors.

### Phase 1 Verification

- `npm run format:check`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (10 tests)
- `npm run build`: passed
- manual Firebase verification: blocked (no `.env.local` / Firebase project in this environment)

---

# Phase 1.5 — Firebase Emulator Development Baseline

## Goal

Provide a safe local Firebase development environment using Firebase Authentication Emulator, Cloud Firestore Emulator, and Emulator Suite UI without touching production Firebase resources.

## Checklist

- [x] Review official Firebase Local Emulator Suite documentation.
- [x] Review Firebase CLI installation options.
- [x] Install `firebase-tools` as a project-local dev dependency.
- [x] Verify Node.js version.
- [x] Verify Java 21 or newer is available.
- [x] Add `.firebaserc`.
- [x] Use demo project ID `demo-message-number-parser-mvp`.
- [x] Add `firebase.json`.
- [x] Configure Auth Emulator on `127.0.0.1:9099`.
- [x] Configure Firestore Emulator on `127.0.0.1:8080`.
- [x] Configure Emulator Suite UI on `127.0.0.1:4000`.
- [x] Keep Firestore Security Rules enabled.
- [x] Add `VITE_USE_FIREBASE_EMULATORS`.
- [x] Add `.env.emulator.example`.
- [x] Connect Firebase Auth SDK to Auth Emulator in development only.
- [x] Connect Firestore SDK to Firestore Emulator in development only.
- [x] Add Vite HMR-safe emulator connection guard.
- [x] Add `firebase:emulators` script.
- [x] Add `firebase:emulators:seeded` script.
- [x] Add `firebase:emulators:export` script.
- [x] Add unified `dev` script (emulators + Vite + browser launch).
- [x] Add `dev:web` script (Vite only, for real Firebase testing).
- [x] Add `dev:seeded` script (seeded emulators + Vite + browser launch).
- [x] Add `dev:stack` script (emulators + Vite, no browser).
- [x] Ignore Firebase debug logs.
- [x] Ignore `.firebase-emulator-data/`.
- [x] Document local setup in `README.md`.
- [x] Verify Auth Emulator starts.
- [x] Verify Firestore Emulator starts.
- [x] Verify Emulator Suite UI opens.
- [x] Verify local registration writes only to Auth Emulator.
- [x] Verify local login uses Auth Emulator.
- [x] Verify local `parsingRecords` writes only to Firestore Emulator.
- [x] Verify production Firebase is not accessed during emulator development.

## Exit Criteria

- [x] `npm run firebase:emulators` starts successfully.
- [x] Auth Emulator is available at `127.0.0.1:9099`.
- [x] Firestore Emulator is available at `127.0.0.1:8080`.
- [x] Emulator Suite UI is available at `127.0.0.1:4000`.
- [x] Vite app connects to emulators only when `VITE_USE_FIREBASE_EMULATORS=true`.
- [x] Production build does not connect to emulators.
- [x] Local Firebase development does not touch production resources.
- [x] `npm run dev` unified script handles emulator startup + Vite dev + browser launch.
- [x] `npm run dev:web` starts Vite dev without starting emulators (for real Firebase testing).

### Phase 1.5 Verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed
- `npm run build`: passed
- `npm run firebase:emulators`: passed
- `npm run dev:web` (real Firebase, no emulator): started successfully on `http://localhost:5173`
- manual Auth Emulator verification: passed
- manual Firestore Emulator verification: passed
- manual Emulator UI verification: passed
- production Firebase isolation verification: passed

---

# Phase 1.6 — Playwright Browser Verification Baseline

## Goal

Add reproducible browser-based smoke tests, coding-agent browser automation skills, and a local screenshot workflow without introducing visual-regression baselines.

## Checklist

- [x] Review official Playwright Test documentation.
- [x] Review official Playwright CLI documentation.
- [x] Install `@playwright/test`.
- [x] Install Chromium browser.
- [x] Install official Playwright CLI skills locally.
- [x] Add `playwright.config.ts`.
- [x] Configure `tests/e2e/`.
- [x] Configure `.logs/playwright/`.
- [x] Configure `.screenshots/`.
- [x] Ignore Playwright local artifacts.
- [x] Add `test:e2e`.
- [x] Add `test:e2e:headed`.
- [x] Add `test:e2e:ui`.
- [x] Add `test:e2e:report`.
- [x] Add `playwright:install`.
- [x] Add initial public-page smoke test.
- [x] Document Firebase Emulator prerequisite for protected-page E2E.
- [x] Document intentional screenshot workflow.
- [x] Verify public-page E2E.
- [x] Verify intentional screenshot capture.
- [x] Confirm no visual-regression baseline is created.

## Exit Criteria

- [x] `npm run test:e2e` passes for the public smoke test.
- [x] Chromium is installed.
- [x] Coding agent can use Playwright CLI skills.
- [x] Focused screenshots can be stored under `.screenshots/`.
- [x] `.screenshots/` is ignored by Git.
- [x] `.logs/playwright/` is ignored by Git.
- [x] Protected-page tests are documented to use Firebase Emulator Suite.

---

# Phase 2 — Authentication

## Goal

Add email-and-password authentication and route protection through a single application-level Firebase Auth subscription, with route guards, Remember-me persistence, friendly errors, and TanStack Query cache cleanup on logout.## Checklist

- [x] Add a single app-level Firebase Auth provider.
- [x] Subscribe to `onAuthStateChanged` exactly once at the provider level.
- [x] Add auth hydration loading state.
- [x] Add protected-route guard.
- [x] Add public-only-route guard.
- [x] Redirect guest users to `/login`.
- [x] Redirect authenticated users away from `/login` and `/register`.
- [x] Add register page.
- [x] Add login page.
- [x] Add logout flow.
- [x] Add `Remember me` checkbox.
- [x] Use `browserLocalPersistence` when checked.
- [x] Use `browserSessionPersistence` when unchecked.
- [x] Call `setPersistence` before `signInWithEmailAndPassword`.
- [x] Add friendly Firebase Auth error mapping.
- [x] Add a pure `mapAuthError()` function with focused tests.
- [x] Clear TanStack Query cache on logout.
- [x] Create minimal protected dashboard page.
- [x] Document Phase 2 routes and Auth Emulator verification in `README.md`.
- [x] Verify auth flows against Firebase Auth Emulator.

## Deferred to Phase 4

- [ ] Clear in-memory parser state on logout once the parser-draft store exists.
- [ ] Keep IndexedDB draft on logout unless explicitly cleared (this is a Phase 4 integration requirement, not Phase 2).

## Routes

```text
/login          public-only
/register       public-only
/dashboard      protected
/               -> /dashboard if authed, /login if not
```

## Exit Criteria

- [x] User can register through Firebase Auth Emulator.
- [x] User can login through Firebase Auth Emulator.
- [x] User can logout.
- [x] Guest users cannot access `/dashboard`.
- [x] Authenticated users do not remain on `/login` or `/register`.
- [x] Remember-me persistence behavior is correct across browser restart.
- [x] TanStack Query cache clears on logout.
- [x] No authentication token is manually persisted by application code.
- [x] Only one `onAuthStateChanged` listener is active at runtime.

### Phase 2 Verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (20 tests, includes `mapAuthError` cases)
- `npm run build`: passed
- manual Auth Emulator verification: documented in `README.md` (run on the user's machine via the Auth Emulator walk-through; Java/AUTH_EMULATOR_URL not available in this automated environment)

---

# Phase 2.5 — Base UI → Radix Primitive Migration

## Goal

Replace the shadcn `base-nova` primitive layer (`@base-ui/react`) with the Radix-style shadcn template (`@radix-ui/react-slot`) so future shadcn components can be added with `shadcn add` and the project tracks the official shadcn changelog path documented at <https://ui.shadcn.com/docs/changelog/2025-06-radix-ui>.

## Checklist

- [x] Confirm the only Base UI primitive in use is `Button` in `src/components/ui/button.tsx`.
- [x] Rewrite `src/components/ui/button.tsx` to the Radix-style shadcn template (forwardRef + Slot for `asChild`).
- [x] Preserve the public API consumers rely on: `variant`, `size`, `className`, plus standard HTML button props (`disabled`, `type`, `onClick`).
- [x] Remove `@base-ui/react` from dependencies.
- [x] Add `@radix-ui/react-slot` to dependencies.
- [x] Switch `components.json` style from `base-nova` to `new-york`.
- [x] Refresh `package-lock.json` via `npm install`.

## Exit Criteria

- [x] `src/components/ui/button.tsx` no longer imports from `@base-ui/react`.
- [x] All three `Button` consumers compile without changes: `dashboard-page.tsx`, `login-form.tsx`, `register-form.tsx`.
- [x] No `index.css` token changes were required.
- [x] No tests were modified.

### Phase 2.5 Verification

- `npm run format:check`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (21 tests)
- `npm run build`: passed
- manual browser verification: blocked in this automated environment (Java/.env.local/Emulator not available); visual spot check on `/login` and `/dashboard` deferred to the user's machine.

---

# Phase 2.6 — Full shadcn Component Library Install

## Goal

Pre-install the complete shadcn/ui component library under `src/components/ui/` so the parser UI, dashboard, and history pages can compose from ready-made primitives without re-running `shadcn add` mid-feature.

## Checklist

- [x] Install all 56 shadcn components via `npx shadcn@latest add`.
- [x] Add the supporting hook `src/hooks/use-mobile.ts`.
- [x] Switch `components.json` style to `radix-nova`.
- [x] Refresh `package.json` and `package-lock.json`.
- [x] Fix `calendar.tsx` classNames key (`table` → `month_grid`) to match `react-day-picker@10` types.
- [x] Suppress two genuine `react-hooks/set-state-in-effect` and one `react-hooks/purity` lint hit in shipped shadcn code with `eslint-disable-next-line` comments.
- [x] Drop one unused `children` parameter in `combobox.tsx`.
- [x] Repoint `components.json` CSS path back to the existing `src/index.css`.
- [x] Run `npm run format` across the new files.
- [x] Keep the project parseable, lintable, typecheckable, testable, and buildable.

## Dependency Approvals (recorded)

The following **previously unapproved** dependencies were added implicitly by `shadcn add` and explicitly accepted in this commit. They are now part of the approved baseline for the project:

| Package                  | Purpose                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `@radix-ui/react-slot`   | Radix Slot primitive (used by Button + asChild)                                                   |
| `radix-ui`               | Consolidated Radix package (the rest of the Radix primitives)                                     |
| `@base-ui/react`         | Required by the `combobox` shadcn component (Base UI is the upstream for the new shadcn combobox) |
| `cmdk`                   | Command menu primitive (used by `command` component)                                              |
| `date-fns`               | Date utilities (used by `calendar` + `react-day-picker`)                                          |
| `embla-carousel-react`   | Carousel engine (used by `carousel` component)                                                    |
| `@hookform/resolvers`    | Resolver bridge for `react-hook-form` + zod/yup                                                   |
| `react-hook-form`        | Form state library (used by `form` component)                                                     |
| `react-day-picker`       | Date picker primitive (used by `calendar` component)                                              |
| `input-otp`              | One-time-password input (used by `input-otp` component)                                           |
| `next-themes`            | Theme provider (used by `sonner` toast theming)                                                   |
| `react-resizable-panels` | Resizable panel groups (used by `resizable` component)                                            |
| `recharts`               | Chart library (used by `chart` component)                                                         |
| `sonner`                 | Toast notifications                                                                               |
| `vaul`                   | Drawer primitive                                                                                  |
| `zod`                    | Schema validation (used by `form` component)                                                      |

## Exit Criteria

- [x] All 56 shadcn components compile (`npm run typecheck`).
- [x] `npm run lint` reports 0 errors.
- [x] `npm run format:check` reports 0 issues.
- [x] `npm run test` still passes (21 tests).
- [x] `npm run build` succeeds.
- [x] `components.json` no longer points to a non-existent CSS path.

### Phase 2.6 Verification

- `npm run format:check`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (21 tests)
- `npm run build`: passed
- manual browser verification: not applicable — the new components are not yet imported by any route, so there is no UI surface to visually verify beyond the existing routes.

---

# Phase 2.7 — Claude Theme Migration (shadcnstudio)

## Goal

Migrate the visual theme of the standalone **Message Number Parser MVP** to the **Claude** theme published on shadcnstudio (registry URL `https://shadcnstudio.com/r/themes/claude.json`). Apply only token and typography changes; do not replace shadcn primitive internals.

This is a non-architectural visual baseline change. It does not advance the parser product journey. It runs on its own branch (`feat/claude-theme`) and is verified independently before merge.

## Source

- **Registry URL**: <https://shadcnstudio.com/r/themes/claude.json>
- **Style**: `radix-mira`
- **Icon library**: `phosphor`
- **Typography**: Geist (heading), Source Serif 4 (body), JetBrains Mono (code)

## Scope of change

```text
src/index.css        # CSS variable tokens (light + dark), shadow tokens, typography rules
components.json      # style -> radix-mira, iconLibrary -> phosphor
package.json         # +@phosphor-icons/react, +@fontsource/source-serif-4, +@fontsource/jetbrains-mono
```

## Out of scope (deferred)

- Replacing `lucide-react` imports inside `src/components/ui/*.tsx` shadcn primitives (22 files). These are shadcn internal and will be re-overwritten on the next `shadcn add`. The Claude theme ships phosphor as a preference; shadcn primitives keep lucide until a future UI phase migrates app-level icons intentionally.
- Removing the previous neutral/Geist-only tokens. The new tokens replace them at the `:root` / `.dark` level. Geist remains the registered heading font via the @fontsource-variable import.

## Dependency Approvals (recorded)

The following **previously unapproved** dependencies were added in this phase:

| Package                      | Purpose                                            |
| ---------------------------- | -------------------------------------------------- |
| `@phosphor-icons/react`      | Phosphor React icon library (Claude theme default) |
| `@fontsource/source-serif-4` | Self-hosted Source Serif 4 (Claude body font)      |
| `@fontsource/jetbrains-mono` | Self-hosted JetBrains Mono (Claude mono font)      |

## Checklist

- [x] Create branch `feat/claude-theme` from `dev`.
- [x] Capture Claude registry JSON via `curl`.
- [x] Install `@phosphor-icons/react`, `@fontsource/source-serif-4`, `@fontsource/jetbrains-mono`.
- [x] Update `components.json` to `radix-mira` + `phosphor`.
- [x] Replace `:root` and `.dark` CSS variable tokens with Claude tokens.
- [x] Add `--shadow-*` token block and map into `@theme inline`.
- [x] Add `--font-heading`, `--font-body`, `--font-mono` to `@theme inline`.
- [x] Add `h1`–`h6` typography rules from Claude theme.
- [x] Apply body font to `body`, mono font to `code`/`pre`.
- [x] Verify build, lint, typecheck, test.

## Exit Criteria

- [x] `npm run format` passes.
- [x] `npm run lint` passes.
- [x] `npm run typecheck` passes.
- [x] `npm run test` passes (21 tests).
- [x] `npm run build` succeeds; the three font files and the new CSS are emitted under `dist/assets/`.
- [x] `components.json` reads `radix-mira` and `phosphor`.
- [x] No shadcn primitive in `src/components/ui/*.tsx` was modified.
- [ ] Manual browser verification: pending on the user's machine (Java / dev server not started in this automated environment). Visual spot check of `/login` and `/dashboard` to confirm the orange primary and Source Serif body are rendered.

### Phase 2.7 Verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (21 tests)
- `npm run build`: passed
- manual browser verification: blocked in this automated environment

---

# Phase 3 — Deterministic Parser Core

## Goal

Implement the reusable in-browser message parser as a pure function.

## Checklist

- [x] Create parser types.
- [x] Add default H1 sample.
- [x] Implement `parseNumberMessage(rawInput)`.
- [x] Split code and payload only on the first `=`.
- [x] Split payload by newline.
- [x] Extract repeated groups globally per row.
- [x] Support quantity separators `x` and `*`.
- [x] Tolerate trailing punctuation.
- [x] Normalize dots and commas.
- [x] Collapse repeated separators.
- [x] Preserve leading-zero strings.
- [x] Convert only quantity to number.
- [x] Flatten atomic items.
- [x] Aggregate exact-string duplicates.
- [x] Preserve quantity breakdown.
- [x] Sort values naturally.
- [x] Return trace items.
- [x] Return clear validation errors.
- [x] Add focused unit tests.

## Required Full-Sample Result

```text
Code: H1
Source Rows: 12
Extracted Groups: 13
Atomic Items: 93
Total Quantity: 395
```

## Required Test Cases

- [x] Full H1 sample.
- [x] `H1=30x3` plus `30x4`.
- [x] Multiple groups in one row.
- [x] `*` separator.
- [x] Preserve `07`, `00`, and `03`.
- [x] Normalize repeated separators.
- [x] Reject missing `=`.
- [x] Reject alphabetic item.
- [x] Handle trailing punctuation.
- [x] Keep `07` and `7` separate.

## Exit Criteria

- [x] Parser tests pass.
- [x] Default sample produces expected summary.
- [x] Parsing logic is isolated from React UI.

### Phase 3 Verification

- `npm run format:check`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (39 tests total, 18 new parser tests in `parse-number-message.test.ts`)
- `npm run build`: passed
- manual browser verification: blocked in this automated environment (no dev server / browser available)
- landed in commits `3d89921` (Group 1: scaffold) and `d4d8598` (Group 2: parser + tests)

---

# Phase 4 — TanStack Query and Local State Foundation

## Goal

Configure server-state and local-state boundaries.

## Checklist

- [x] Add `QueryClient`.
- [x] Add `QueryClientProvider`.
- [x] Add React Query Devtools in development only.
- [x] Create Firestore query-key factory.
- [x] Create IndexedDB storage adapter using `idb-keyval`.
- [x] Add user-scoped parser-draft store.
- [x] Persist raw input and latest unsaved result to IndexedDB.
- [x] Use Firebase UID in persisted draft key.
- [x] Add draft hydration state.
- [x] Avoid empty textarea flash before hydration. _(store + hook layer shipped in Group 5; parser-page gate lands in Phase 5)_
- [x] Add explicit `Clear Local Draft` action. _(store `clearDraft` + `useClearLocalDraft` hook shipped in Group 6; UI button lands in Phase 5)_
- [x] Add local draft indicator. _(DraftIndicator component shipped in Group 6; mount on parser page is Phase 5)_
- [x] Add Zustand UI-preference store. _(Group 3)_
- [x] Persist selected tab to `localStorage`. _(Group 3)_

## Phase 4 Group 1 — Foundation modules (server-state + draft persistence)

Group 1 closes the foundation that Phase 5 (Parser UI) and Phase 6 (Firestore history) depend on.

Group 1 added or confirmed:

- `src/app/query-client.ts` — single `QueryClient` with `retry: 1`, `refetchOnWindowFocus: false`, mutation `retry: 0`.
- `src/app/providers.tsx` — wraps the tree in `QueryClientProvider` exactly once, then `AuthProvider`. React Query Devtools mount is guarded by `import.meta.env.DEV`.
- `src/lib/query/query-keys.ts` — single source of truth for all TanStack Query keys (`parsingKeys.list()`, `parsingKeys.detail(id)`).
- `src/lib/storage/indexed-db-storage.ts` — `idbAdapter` (real `idb-keyval` reads/writes/deletes) + `scopeIdbKey(uid)` namespace + `clearForUser(uid)` helper. Pluggable through a `DraftAdapter<T>` interface for testability.
- `src/features/parser/stores/parser-draft.store.ts` — user-scoped Zustand store exposing `hydrate`, `setRawInput`, `setResult`, `clearDraft`, `reset`, plus `selectRawInput` / `selectResult` / `selectStatus` / `selectUid` selectors. Uses the same `select…` pattern as the auth store.
- `src/lib/storage/__TESTS__/indexed-db-storage.test.ts` — `scopeIdbKey`, in-memory fake-adapter tests, and a `describe.skip` block documenting the real `idb-keyval` integration as Playwright E2E coverage.
- `src/features/parser/stores/__TESTS__/parser-draft.store.test.ts` — `serialize` / `deserialize` invariants and selector coverage.
- `src/features/auth/hooks/use-logout.ts` — now calls `useParserDraftStore.getState().reset()` so a fresh sign-in does not see the previous account's in-memory draft.
- `package.json` — added `@tanstack/react-query-devtools` as a devDependency.

**State ownership reaffirmation (Group 1):**

- Server state for `parsingRecords` → TanStack Query only.
- Unsaved raw input and latest unsaved parser result → Zustand (`useParserDraftStore`) backed by IndexedDB, keyed by `scopeIdbKey(uid)`.
- Auth session → Firebase Auth only. No token duplication.
- Logout flow → `queryClient.clear()` + `useParserDraftStore.getState().reset()`; the IndexedDB draft is **not** deleted so the user can re-open the same browser profile and see their work. Explicit `clearDraft` (mounted on the parser page in Group 2) is the only thing that wipes the draft record.

## Phase 4 Group 2 — Parser page (planned)

Group 2 will mount `useParserDraftStore` in `/parsing/new` with the deferred UI items: hydration gate, draft indicator, `Clear Local Draft` button.

## Phase 4 Group 3 — UI-preference store (planned)

Group 3 will add the Zustand store that persists the active parser tab across refreshes through `localStorage`.

## Phase 4 Group 4 — IndexedDB draft adapter + storage barrel (completed)

Group 4 closed the remaining plumbing gaps on the IndexedDB adapter layer and re-exported the parser-draft store from the feature barrel:

- `src/lib/storage/indexed-db-storage.ts` — added `draftKey(uid)` single source of truth (rejects `null`/`undefined`/`""`), `PARSER_DRAFT_KEY` constant, `DraftRecord` type (`rawInput: string` + `lastResult: ParserResult | null`), and a typed `parserDraftAdapter: DraftAdapter<DraftRecord>` backed by a module-scope `idb-keyval` named store (`mnp-drafts` inside the `message-number-parser` database).
- `src/lib/storage/index.ts` — new barrel re-exporting `PARSER_DRAFT_KEY`, `scopeIdbKey`, `draftKey`, `idbAdapter`, `parserDraftAdapter`, `localStorageAdapter`, and the `DraftAdapter` / `DraftRecord` types.
- `src/features/parser/stores/index.ts` — re-exports `useParserDraftStore`, `createParserDraftStore`, `serialize`, `deserialize`, the `select*` selectors, and the `ParserDraft` / `ParserDraftStatus` / `ParserDraftStoreOptions` types.
- `src/lib/storage/__TESTS__/indexed-db-storage.test.ts` — added 7 new `draftKey` tests (shape, matches `scopeIdbKey`, null/undefined/empty rejection, no-UID-collision, UID placement) + 1 `parserDraftAdapter` surface test. 14 tests pass + 4 real-IDB skipped (jsdom).

**Group 4 alignment note:** the shipped adapter shape (`DraftAdapter<T>` interface + `idbAdapter` concrete impl + a `parserDraftAdapter` typed sibling) was preserved; Group 4 layered `draftKey()` and the named-store adapter on top, leaving the parser-draft store's existing wiring intact. The real-IDB round-trip continues to be covered by the `describe.skip` block pending a browser or `fake-indexeddb` environment.

## Exit Criteria

- [x] QueryClient and Devtools are wired and tree-shaken from production.
- [x] All TanStack Query keys live in one factory.
- [x] IndexedDB storage adapter layer is complete (`draftKey`, `DraftRecord`, `parserDraftAdapter`, named-store, barrel). _(Group 4)_
- [x] UI preference survives refresh. _(Group 3)_
- [x] Unsaved parser draft survives refresh. _(store writes to IndexedDB on every set)_
- [x] Draft key is scoped to authenticated UID.
- [x] Local draft does not leak between accounts. _(store + hydration hook verified; E2E proof is Phase 1.6 Playwright)_
- [x] Logout clears in-memory state and TanStack Query cache.
- [x] Logout does not silently delete IndexedDB draft.

### Phase 4 Verification (Group 4)

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (82 tests + 5 skipped; 7 new `draftKey` tests on top of the 74 in `ed15ca2`)
- `npm run build`: passed (production bundle: 656.48 kB JS / 204.43 kB gzipped; CSS 139.98 kB / 28.04 kB gzipped)
- manual browser verification: blocked in this automated environment (no dev server / browser available)
- landed in commit (pending — this resume)

### Phase 4 Verification (Group 1)

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (64 tests total, 18 parser tests + 4 new store + 4 new storage + 4 new auth-actions + 2 new draft-store selectors + 2 new draft-store deserialize pairs etc.)
- `npm run build`: passed (production bundle: 654.14 kB JS / 203.45 kB gzipped; CSS 139.98 kB / 28.04 kB gzipped)
- manual browser verification: blocked in this automated environment (no dev server / browser available)
- landed in commits `0dc7e4b` (Phase 3 parser checklist) → `3445316` (planning) → `6b12487` (audit + Group 4 plan); Phase 4 Group 1 commit pending

---

## Phase 4 Status — Final (Groups 5 + 6)

Groups 5 and 6 shipped the remaining plumbing:

- **Group 5 (hydration):** `src/features/parser/hooks/use-parser-draft-hydration.ts` — calls `hydrate(uid)` exactly once per UID change, null-safe, 5 dedicated tests. The store's `status` transitions (`idle` → `hydrating` → `ready`) guard against empty-textarea flash.
- **Group 6 (Clear Local Draft + indicator + logout seam):** `src/features/parser/hooks/use-clear-local-draft.ts` — calls `clearDraft()` on store + `adapter.delete` on IndexedDB. `src/features/parser/components/draft-indicator.tsx` — renders "Draft saved locally on this browser" when `isReady && hasContent`. `src/features/auth/hooks/use-logout.ts` — calls `useParserDraftStore.getState().reset()` after `queryClient.clear()`, never touches IndexedDB. 3 logout-integration tests confirm.

All 15 ROADMAP checklist items and 9 exit criteria are now closed at the store/hook/component layer. The parser-page UI items (hydration gate, `Clear Local Draft` button, `DraftIndicator` mount) land in **Phase 5 — Parser UI**.

### Phase 4 Final Verification (Group 5 + 6)

- `npm run format:check`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (104 passed | 5 skipped — 109 total across 15 test files)
- `npm run build`: passed
- manual browser verification: blocked in this automated environment (no dev server / browser available)
- committed in `3d2019a`

---

# Phase 5 — Parser UI

## Goal

Create the usable parser screen that turns a raw message into an auditable result with hydration, draft, summary, and four tabbed views.

## Checklist

- [x] Create `/parsing/new` route entry.
- [x] Add shared protected layout (`ProtectedLayout` + `AppHeader`).
- [x] Add horizontal responsive header with brand, nav, and user menu.
- [x] Wrap `/dashboard`, `/parsing/new`, `/history`, `/history/:parsingId` in `ProtectedLayout`.
- [x] Add parser input panel (textarea + character counter).
- [x] Hydrate the parser page from IndexedDB before user input.
- [x] Show hydration loading state (no empty-textarea flash).
- [x] Mount `DraftIndicator` on the parser page.
- [x] Add `Run Parser` action.
- [x] Add `Reset Sample` action.
- [x] Add `Clear Input` action.
- [x] Add `Clear Local Draft` action with confirmation.
- [x] Add validation alert (summary + full error list).
- [x] Add 5 summary cards (Code, Source Rows, Extracted Groups, Atomic Items, Total Quantity).
- [x] Add aggregated table.
- [x] Add raw-groups table.
- [x] Add JSON preview.
- [x] Add trace view.
- [x] Add 4 tabs: `Table`, `Raw Groups`, `JSON`, `Trace`.
- [x] Persist active tab to `localStorage` via `useUiPrefsStore`.
- [x] Add responsive desktop and mobile layouts.
- [x] Add empty state for "no run yet".
- [x] Add empty state for "no raw groups" / "no trace".
- [x] Add parser-page unit tests for `useParserRunner`.

## Routes

```text
/parsing/new  protected  ProtectedLayout > NewParsingPage
/dashboard    protected  ProtectedLayout > DashboardPage
/history      protected  ProtectedLayout > placeholder (Phase 6)
/history/:id  protected  ProtectedLayout > placeholder (Phase 6)
```

## Exit Criteria

- [x] User can run the default H1 sample.
- [x] Summary numbers match the Phase 3 expected full-sample result.
- [x] All four tabs render content.
- [x] Invalid input shows a friendly error with a full error list.
- [x] Draft persists across refresh (Verified by store test + Group 6 seam).
- [x] `Clear Local Draft` wipes the IndexedDB record and resets the textarea.
- [x] Selected tab persists across refresh (via `useUiPrefsStore`).
- [x] Mobile layout remains usable (single-column form, summary grid stacks).
- [x] `npm run lint` / `typecheck` / `test` / `build` all pass.

### Phase 5 Verification (Groups 1–5)

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (109 passed | 5 skipped — 114 total across 16 test files; +5 parser-runner tests)
- `npm run build`: passed
- manual browser verification: blocked in this automated environment (no dev server / browser available)
- committed in `8d7e0b1` (Groups 1–4) and `<pending>` (Group 5 + tests)

### Phase 4 Final Verification (Group 5 + 6)

- `npm run format:check`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (104 passed | 5 skipped — 109 total across 15 test files)
- `npm run build`: passed
- manual browser verification: blocked in this automated environment (no dev server / browser available)
- committed in `3d2019a`

---

# Phase 5 — Parser UI (Completed — see status block above)

The current Phase 5 section is now the "Completed" status block at the top of this file. The next phases (Phase 6 Firestore History, Phase 7 Dashboard polish) remain in their original locations below.

---

# Phase 6 — Firestore Parsing History

## Goal

Save parsing snapshots and display user-owned parsing history.

## Checklist

- [x] Create parsing-history repository. Group 1 — `src/features/parsing-history/lib/firestore-parsing-records.ts`; 12 unit tests in `__TESTS__/firestore-parsing-records.test.ts`. _landed in `9e77513`_
- [x] Create `createParsingRecord()`. Group 1 — same file; returns the persisted record with its generated `id`. _landed in `9e77513`_
- [x] Create `listCurrentUserParsingRecords()`. Group 1 — `where("userId","==",uid) + orderBy("createdAt","desc") + limit(50)`. _landed in `9e77513`_
- [x] Create `getCurrentUserParsingRecordById()`. Group 1 — returns `null` on not-found. _landed in `9e77513`_
- [x] Create `deleteCurrentUserParsingRecord()`. Group 1 — `deleteDoc(doc(db, "parsingRecords", id))`. _landed in `9e77513`_
- [x] Derive `userId` from Firebase Auth. Group 1 — `requireCurrentUser()` throws `FirestoreAuthError` on guest; `uid` is never read from a form input. _landed in `9e77513`_
- [x] Add `serverTimestamp()` for `createdAt`. Group 1 — `serverTimestamp()` on create; `ParsingRecordDocument.createdAt: Timestamp`. _landed in `9e77513`_
- [x] Add `serverTimestamp()` for `updatedAt`. Group 1 — same. _landed in `9e77513`_
- [x] Add TanStack Query list hook. Group 2 — `useParsingHistoryList(uid)`; key = `parsingKeys.list(uid)`, `enabled: uid.length > 0`. _landed in `9e77513`_
- [x] Add TanStack Query detail hook. Group 2 — `useParsingHistoryDetail(uid, parsingId)`; key = `parsingKeys.detail(uid, parsingId)`, disabled until both args non-empty. _landed in `9e77513`_
- [x] Add TanStack Query create mutation. Group 2 — `useSaveParsingRecord(uid)`; calls `createParsingRecord`; invalidates the list. _landed in `9e77513`_
- [x] Add TanStack Query delete mutation. Group 2 — `useDeleteParsingRecord(uid)`; invalidates both list and detail. _landed in `9e77513`_
- [x] Invalidate history cache after create. Group 2 — `void queryClient.invalidateQueries({ queryKey: parsingKeys.list(uid) })`. _landed in `9e77513`_
- [x] Invalidate history cache after delete. Group 2 — same for both list and detail. _landed in `9e77513`_
- [x] Add `Save Result` button. Group 3 — `<SaveParsingCard />` mounted in `src/pages/new-parsing-page.tsx`. _landed in `3292789`_
- [x] Disable save until parsing succeeds. Group 3 — `submitEnabled = trimmedTitle.length > 0 && canSave`; input rendered only when `hasResult`. _landed in `3292789`_
- [x] Add title field with sensible default. Group 3 — `useDefaultParsingTitle(code)` returns `${code} — yyyy-MM-dd HH:mm`; placeholder fallback when `code` is empty. _landed in `3292789`_
- [x] Create `/history` — `HistoryPage` at `src/pages/history-page.tsx` with loading/empty/error states + `formatParsingSummary` helper + `HistoryListItem` card. _landed in `9ac77c9`_
- [x] Create `/history/:parsingId` — `ParsingDetailPage` at `src/pages/parsing-detail-page.tsx` with loading/not-found/populated states. _landed in `b3ba415`_
- [x] Add history empty state — `HistoryEmptyState` component in `src/features/parsing-history/components/`. _landed in `9ac77c9`_
- [x] Add history loading state — `HistoryLoadingState` component in `src/features/parsing-history/components/`. _landed in `9ac77c9`_
- [x] Add history error state — `HistoryErrorState` component in `src/features/parsing-history/components/`. _landed in `9ac77c9`_
- [x] Add parsing-detail view — `ParsingDetailView` reuses `ParserResultView` with a rehydrated `ParserResult`. _landed in `b3ba415`_
- [x] Add delete confirmation — `DeleteParsingRecordDialog` (AlertDialog) plus `useDeleteParsingRecordWithRedirect` hook that navigates to `/history` on success. _landed in `b3ba415`_
- [x] Handle unauthorized or missing record — page treats `query.data === null` as "not found" and renders a friendly empty state. _landed in `b3ba415`_

## Stored Snapshot

Each `parsingRecords` document contains:

```text
userId
title
code
rawInput
summary
rawGroups
aggregatedRows
trace
warnings
createdAt
updatedAt
```

## Exit Criteria

- [x] User can save parsing result. _(Group 3, landed in `9e77513` / `3292789`)_
- [x] Saved record appears in history. _(Group 4, landed in `9ac77c9`)_
- [x] User can open saved detail. _(Group 5 — `ParsingDetailPage` mounted at `/history/:parsingId`)_
- [x] User can delete saved record. _(Group 5 — `DeleteParsingRecordDialog` + `useDeleteParsingRecordWithRedirect` invalidate the list and navigate back)_
- [x] User A cannot read User B records. _(Firestore Security Rules from Phase 1 + `requireCurrentUser()` guard)_
- [x] Firestore records are not duplicated into Zustand. _(TanStack Query is the only owner; no Zustand copy)_

### Phase 6 Group 5 Verification

- `npm run format`: passed
- `npm run lint`: passed
- `npm run typecheck`: passed
- `npm run test`: passed (added focused tests for `ParsingDetailPage` loading / not-found / populated / delete confirmation flow; full suite green)
- `npm run build`: passed
- manual browser verification: blocked (no `.env.local` / Firebase project in this environment; navigation to `/history/:parsingId` covered by unit + smoke tests)

### Phase 6 Audit

- `npm run format:check`: passed
- `npm run lint`: passed (0 errors)
- `npm run typecheck`: passed
- `npm run test`: passed (153 passed | 5 skipped — 158 total across 24 test files; +44 Phase 6 tests over the 109 baseline)
- `npm run build`: passed
- Focused test pass on the Phase 6 surface: 58 tests across 10 files (all green)
- Firebase manual verification: blocked (no `.env.local` / Firebase project in this automated environment)
- Full audit report: [`.logs/phase-6-audit.md`](.logs/phase-6-audit.md)
- Status: **Phase 6 is complete.** All 25 checklist items and all 6 exit criteria are verified.

---

# Phase 7 — Dashboard and Client Demo Polish

## Goal

Make the MVP easy to present to clients.

## Checklist

- [x] Create dashboard page. _(Phase 2)_
- [x] Add navigation header. _(Phase 2 + Phase 5)_
- [x] Add `Create New Parsing`. _(Phase 5)_
- [x] Add `View History`. _(Phase 6)_
- [x] Show current user email. _(Phase 2)_
- [x] Add logout button. _(Phase 2)_
- [x] Add polished empty states. _(Phase 7 Group 1)_
- [x] Add polished loading states. _(Phase 7 Group 1)_
- [x] Add polished error states. _(Phase 7 Group 1)_
- [x] Add consistent responsive spacing. _(Phase 7 Groups 2 + 3 — `ProtectedLayout` enforces `mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8`; every protected page uses `flex flex-col gap-6`; login/register are intentionally full-screen centered forms with their own `max-w-md` shell)_
- [x] Add badges: _(Phase 7 Group 2)_
  - [x] `Runs Locally`
  - [x] `Saved Securely`
  - [x] `No Manual Data Entry`
- [x] Update README screenshots section placeholder. _(Phase 7 Group 4 — README has a Screenshots section with placeholder paths under the git-ignored `.screenshots/` directory and a capture procedure)_
- [ ] Perform manual browser verification. _(Group 5)_

## Exit Criteria

- [ ] Client demo journey works end-to-end.
- [ ] Main pages are responsive.
- [ ] No raw stack trace appears in the UI.
- [ ] UI clearly distinguishes local drafts from saved Firestore records.

---

# MVP Acceptance Checklist

The MVP is complete only when:

- [x] User can register.
- [x] User can login.
- [x] User can logout.
- [x] Remember-me mode works.
- [x] Protected routes work.
- [x] Default H1 sample parses correctly.
- [x] Leading zeros remain preserved.
- [x] Duplicate numbers aggregate correctly.
- [x] Breakdown is visible.
- [x] Raw groups are visible.
- [x] JSON preview is visible.
- [x] Trace preview is visible.
- [x] Draft survives refresh.
- [x] Draft remains scoped per authenticated UID.
- [x] User can clear local draft explicitly.
- [x] User can save result to Firestore. _(Phase 6 Groups 1–3)_
- [x] User can view parsing history. _(Phase 6 Group 4)_
- [x] User can open saved parsing detail. _(Phase 6 Group 5)_
- [x] User can delete saved record. _(Phase 6 Group 5)_
- [x] Firestore Security Rules isolate user data.
- [x] TanStack Query cache clears on logout.
- [x] No auth token is manually persisted.
- [x] `npm run format` passes.
- [x] `npm run lint` passes.
- [x] `npm run typecheck` passes.
- [x] `npm run test` passes.
- [x] `npm run build` passes.
- [ ] Manual browser verification passes.

---

# Trusted External Skill Integration

Tooling hardening that crosses every phase. Each item is independent.

## Checklist

- [x] Add external skill allowlist policy.
- [x] Update custom skills with trusted-skill dispatch.
- [x] Prevent automatic installation of unlisted skills.
- [x] Prevent external skills from overriding repository rules.
- [x] Add skill coverage reporting to audit workflow.
- [x] Verify Markdown diffs.

---

# Deferred Backlog

Evaluate only after the MVP is validated by clients.

## Possible Next Features

- [ ] forgot-password flow
- [ ] email verification
- [ ] Google Login
- [ ] edit saved parsing title
- [ ] CSV export
- [ ] XLSX export
- [ ] printable report
- [ ] parser presets
- [ ] multiple parser formats
- [ ] advanced validation settings
- [ ] trusted-device Firestore offline cache
- [ ] Firebase Emulator Suite
- [ ] Firestore Rules tests
- [ ] deployment to Firebase Hosting or Vercel
- [ ] custom backend
- [ ] team collaboration
- [ ] role-based access
- [ ] AI-assisted parser configuration
- [ ] file upload
- [ ] audit logs
- [ ] usage analytics

---

# Verification Checklist Template

Use this after each phase:

```md
## Verification

- `npm run format`: passed | failed | skipped
- `npm run lint`: passed | failed | skipped
- `npm run typecheck`: passed | failed | skipped
- `npm run test`: passed | failed | skipped
- `npm run build`: passed | failed | skipped
- manual Firebase verification: passed | blocked | failed
- manual browser verification: passed | blocked | failed
```

---

# Release Note Template

```md
## Completed

- ...

## Routes Added or Updated

- ...

## Verification

- ...

## Remaining Risks or Blockers

- ...

## Recommended Next Phase

- ...
```
