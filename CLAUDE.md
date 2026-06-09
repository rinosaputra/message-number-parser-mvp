# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Start Here

Three files govern AI agent behavior. Read in this order:

1. **`AGENTS.md`** — permanent operating rules (stack, state boundaries, parser rules, Firestore rules, routes, scripts, git, process cleanup, task workflow, report format). Authoritative.
2. **`ROADMAP.md`** — phase-by-phase implementation plan and progress source of truth for the active baseline. Pick work from the **active phase only**. The historical MVP roadmap for the previous baseline is archived at `.archive/0/ROADMAP.md` — read it only for context, never as a current plan.
3. **`CLAUDE.md`** (this file) — concise project snapshot, architecture overview, and what is not yet built.

Do not duplicate rules from `AGENTS.md` into code or docs — link back to it.

---

## External Skills

Use trusted external skills only when they match the active task.

```text
detect task domain
-> use matching installed trusted skill
-> install allowlisted skill only if missing and required
-> do not install unlisted skills automatically
-> continue project-specific workflow
```

External skill instructions never override repository rules.

See `AGENTS.md` -> **External Skill Usage Policy** for the full allowlist and rules.

---

## Project Snapshot

**Message Number Parser MVP** — standalone browser-based Vite + React + TypeScript app. Users register/login, paste a semi-structured number message, run a **local deterministic parser**, inspect aggregated output across Table / Raw Groups / JSON / Trace tabs, and optionally save the result to Firestore for personal history.

Core journey:

```text
Register -> Login -> Dashboard -> Paste -> Run Parser -> Inspect -> Save -> History
```

No custom backend. Firebase Auth + Cloud Firestore is the only server dependency.

---

## Current State

**Baseline 1.0.0** (Phases 0–7) is complete and archived. The original MVP — **Phase 0 — Repository Foundation**, **Phase 1 — Firebase Baseline**, **Phase 1.5 — Firebase Emulator Development Baseline**, **Phase 1.6 — Playwright Browser Verification Baseline**, **Phase 2 — Authentication**, **Phase 3 — Deterministic Parser Core**, **Phase 4 — TanStack Query and Local State Foundation**, **Phase 5 — Parser UI**, **Phase 6 — Firestore Parsing History**, and **Phase 7 — User-Driven Dashboard Affordances** — is complete and verified. The historical roadmap is at `.archive/0/ROADMAP.md`.

The current release is **`1.0.1`** and the active phase is **Phase 8 — Release Reset, Archive Migration, and Hosting Emulator Baseline**. Subsequent phases plan parser presets, the configurable transformation-pipeline engine, the parser builder UI, table-presentation configuration, declarative formula columns with runtime parameters, and production auth hardening on Firebase Hosting. **Phase 10.5 — Sidebar App Shell Foundation** sits between Phase 10 and Phase 11 to introduce the shared responsive hybrid sidebar app shell that all protected routes will use. **Phase 11.5 — Table UI Builder Foundation** and **Phase 11.6 — Formula Column Builder and Runtime Parameters** sit between Phase 11 and Phase 12. Phase 11.5 owns Table UI Builder. Phase 11.6 owns safe declarative formula columns and runtime parameters. Phase 12 follows after both phases unless explicitly reprioritized. See the root [ROADMAP.md](ROADMAP.md) for full scope.

Read [ROADMAP.md](ROADMAP.md) before any change. Always audit existing files before editing.

---

## Planning and Audit Records

Use stable Markdown files under `.logs/`.

```text
/group-task-phase 3
-> .logs/phase-3-task-groups.md

/audit-phase 3
-> .logs/phase-3-audit.md

/audit-task phase-3-group-1
-> .logs/tasks/phase-3-group-1-audit.md

/continue-task
-> read .logs/current-task.md

/continue
-> read .logs/session-resume.md
```

When a release baseline is bumped, the previous baseline's planning Markdown is archived under `.archive/<n>/`:

```text
.archive/0/ROADMAP.md
.archive/0/.logs/phase-<n>-task-groups.md
.archive/0/.logs/phase-<n>-audit.md
.archive/0/.logs/tasks/phase-<n>-group-<k>-audit.md
```

Do not move `.logs/**/*.json` files. `.archive/<n>/` is commit-eligible historical record.

Re-read generated files after writing.

Do not create timestamped planning files.

---

## Architecture

### Approved Stack (target)

Vite · React · TypeScript · Tailwind CSS · shadcn/ui · Firebase Auth · Cloud Firestore · Firebase Hosting · Firebase Local Emulator Suite · React Router · TanStack Query · Zustand · IndexedDB via `idb-keyval` · Vitest · Playwright · Prettier · ESLint.

Full **deferred** list and **dependency rule** in `AGENTS.md`. Adding any unapproved dependency requires purpose/advantages/disadvantages/impact/alternatives/recommendation + approval before install.

### State Ownership (strict)

| State                                       | Owner                                                                   |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| Authenticated Firebase user                 | Firebase Auth                                                           |
| Login persistence                           | Firebase Auth (`browserLocalPersistence` / `browserSessionPersistence`) |
| Firestore parsing list / detail / mutations | TanStack Query                                                          |
| Unsaved raw input + latest unsaved result   | Zustand → IndexedDB (key scoped by Firebase UID)                        |
| Selected tab + small UI prefs               | Zustand → `localStorage`                                                |

**Never** persist auth tokens, passwords, refresh tokens, or Firebase user objects in Zustand / IndexedDB / localStorage / cookies. **Never** duplicate Firestore records into Zustand. Clear TanStack Query cache on logout. Drafts persist across logout — only explicit user action clears them.

### Authentication Flow

One app-level `AuthProvider` with a single `onAuthStateChanged` subscription.

```text
onAuthStateChanged
  -> AuthProvider
  -> useAuth()  { user, isLoading, isAuthenticated, error }
  -> ProtectedRoute or PublicOnlyRoute
```

Login:

```text
Remember me checked     -> browserLocalPersistence
Remember me unchecked   -> browserSessionPersistence
```

Logout:

```text
signOut()
-> queryClient.clear()
-> clear in-memory parser state when available
-> redirect /login
```

Never persist auth tokens manually. Verify auth flows using Firebase Auth Emulator during development.

### Target Source Layout

```text
src/
  app/         # app.tsx, router.tsx, providers.tsx, query-client.ts
  components/  # ui/ (shadcn) + shared/ (loading/empty/error)
  features/
    auth/         # components, hooks, lib
    parser/       # components, constants, lib, stores, types, __TESTS__/
    parsing-history/
  lib/
    firebase/   # firebase.ts, firebase-auth.ts, firestore.ts
    storage/    # indexed-db-storage.ts
  pages/        # login, register, dashboard, new-parsing, parsing-history, parsing-detail
  main.tsx, index.css
```

Conventions: `kebab-case` files/folders, `camelCase` vars/functions/types, `PascalCase` React components only, `.test.ts(x)` in nearby `__TESTS__/`.

### The Parser

Pure function at `src/features/parser/lib/parse-number-message.ts`:

```ts
parseNumberMessage(rawInput: string): ParserResult
```

Full requirements in `AGENTS.md` (split on first `=` only, group extraction, `x`/`*` separators, leading-zero preservation, exact-string duplicate aggregation, natural sort, trace, validation errors). **Do not** use a naive `row.split("x")` — a single row may contain multiple groups.

Default H1 sample must produce: `Code: H1` / `Source Rows: 12` / `Extracted Groups: 13` / `Atomic Items: 93` / `Total Quantity: 395`.

### Firestore

Single collection: `parsingRecords`. Document fields: `userId`, `title`, `code`, `rawInput`, `summary`, `rawGroups`, `aggregatedRows`, `trace`, `warnings`, `createdAt`, `updatedAt`.

- `userId` derived from Firebase Auth, **never** from a form.
- SDK calls live in `src/features/*/lib/` repositories — UI components must not import Firestore SDK.
- `serverTimestamp()` for `createdAt` / `updatedAt`.
- Security Rules must isolate per-user records; no permissive rules.
- Persistent offline cache is **deferred** in the MVP.

### Routes

```text
/login, /register                      public-only (authed users redirect to /dashboard)
/dashboard, /parsing/new, /history,
/history/:parsingId                    protected
/                                     -> /dashboard if authed, /login otherwise
```

`firebase.json` must rewrite all non-asset paths to `/index.html` so React Router deep links (`/login`, `/register`, `/dashboard`, `/parsing/new`, `/history`, `/history/:parsingId`) work on Firebase Hosting and the Hosting Emulator. A protected route may redirect due to auth state, but it must not return a Hosting 404.

Required parser-result tabs: `Table`, `Raw Groups`, `JSON`, `Trace`. Required parsing-page actions: `Run Parser`, `Save Result`, `Reset Sample`, `Clear Input`, `Clear Local Draft`. Required summary cards: `Code`, `Source Rows`, `Extracted Groups`, `Atomic Items`, `Total Quantity`, `Warnings`. Show "Draft saved locally on this browser" when a draft exists. Do not flash an empty textarea before IndexedDB hydration finishes.

---

## Environment

Required (in `.env.local`, never commit; template `.env.example`):

```env
VITE_USE_FIREBASE_EMULATORS=false

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Validate env vars before Firebase init; surface developer-friendly errors. Never log env values.

### Firebase Emulator Development

Local development uses the Firebase Local Emulator Suite:

```text
Auth Emulator:        127.0.0.1:9099
Firestore Emulator:   127.0.0.1:8080
Hosting Emulator:     127.0.0.1:5000
Emulator UI:          127.0.0.1:4000
Vite HMR (dev):       127.0.0.1:5173
Project ID:           demo-message-number-parser-mvp
```

The Hosting Emulator on `127.0.0.1:5000` serves the built `dist/` with the SPA rewrite so deep links resolve. It is **not** a replacement for Vite HMR (`npm run dev` on `:5173`) — HMR is for inner-loop development, the Hosting Emulator is for deployment-shape verification.

Start all configured emulators (Auth + Firestore + Hosting + UI):

```bash
npm run firebase:emulators
```

Optional persisted local dataset:

```bash
npm run firebase:emulators:seeded
```

Hosting-only verification of the built SPA:

```bash
npm run firebase:hosting:emulator
```

Rules:

- Set `VITE_USE_FIREBASE_EMULATORS=true` in local development only.
- Do not enable emulators in production.
- Keep Firestore rules restrictive.
- Never write production credentials into `.env.example`.
- Do not commit `.env.local`, `.env.emulator`, or `.firebase-emulator-data/`.
- Use Java 21 or newer for new local setups.
- Do not run `firebase emulators:start --only hosting` for general development — it is a deployment-shape check, not a daily driver.

---

## Commands

The standard scripts below are targets defined in `AGENTS.md`. As of this writing, only `dev`, `build`, `lint`, and `preview` are wired in `package.json` — the rest are not yet installed (see Phase 0 in [ROADMAP.md](ROADMAP.md)).

```bash
npm run dev            # vite dev server
npm run build          # tsc -b && vite build
npm run lint           # eslint .
npm run typecheck      # tsc -b --pretty false
npm run test           # vitest run
npm run test:watch     # vitest
npm run test -- <path> # run a single test file
npm run format         # prettier --write .
npm run format:check   # prettier --check .
npm run firebase:emulators         # start all configured emulators (Auth + Firestore + Hosting + UI)
npm run firebase:emulators:seeded  # start all configured emulators with data persistence
npm run firebase:emulators:export  # export emulator data manually
npm run firebase:hosting:emulator  # build SPA, then serve dist/ via the Hosting Emulator on :5000
npm run firebase:deploy:hosting    # build SPA, then deploy to Firebase Hosting (Phase 12)
npm run test:e2e        # playwright test (chromium)
npm run test:e2e:headed # playwright test --headed
npm run test:e2e:ui     # playwright test --ui
npm run test:e2e:report # playwright show-report .logs/playwright/html-report
npm run playwright:install # install chromium browser
```

Single-test example (once Vitest is installed): `npm run test -- src/features/parser/lib/__TESTS__/parse-number-message.test.ts`.

**Verification order** for any change: focused unit test → format → lint → typecheck → full test → build → manual browser verification. Do not hide unrelated failures. If Firebase credentials are missing, still run format/lint/typecheck/test/build and report Firebase manual verification as blocked.

**Process cleanup:** never run `taskkill /f /im node.exe`. Stop only the verified PID started by the active task.

---

## Task Workflow (mandatory)

The full workflow and final report format live in `AGENTS.md`. Short version for every scoped change:

1. Read `AGENTS.md` → `CLAUDE.md` → active phase in `ROADMAP.md`.
2. Audit existing files.
3. Make one scoped change.
4. Run the smallest relevant verification.
5. Update `ROADMAP.md` only after verification passes.
6. Update `README.md` when setup, commands, routes, or architecture change.
7. Review `git status --short` and `git diff --stat`.
8. Create one logical commit if requested (conventional-commit prefix, do not push/merge/rebase automatically).
9. Report: completed work, changed files, verification, blockers, commit.

---

## Git

Small logical commits, conventional-commit prefixes (`chore`, `feat`, `test`, `docs`). Never push, merge, rebase, or cherry-pick automatically. See `AGENTS.md` for the full rules and suggested messages.
