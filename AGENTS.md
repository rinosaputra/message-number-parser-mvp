# AGENTS.md

## Purpose

This file defines the permanent operating rules for AI coding agents working on the standalone **Message Number Parser MVP** repository.

Read this file before modifying any project file. Use `ROADMAP.md` as the source of truth for implementation order and progress. Read `CLAUDE.md` after this file for the concise operational summary.

---

## Product Direction

Build a lightweight standalone web application for parsing semi-structured number messages into auditable aggregated tables.

The MVP journey is:

```text
Register
-> Login
-> Open Dashboard
-> Paste Raw Message
-> Run Parser Locally
-> Inspect Aggregated Table, Raw Groups, JSON, and Trace
-> Save Result to Firestore
-> View Parsing History
-> Open Saved Parsing Detail
```

The first implementation is intentionally small and client-focused. Do not introduce backend infrastructure unless explicitly approved.

The active roadmap (`ROADMAP.md`) extends the original MVP into a configurable transformation-pipeline application across Phases 8–12, adding parser presets, draft versions, a configurable pipeline engine, a builder UI, and production auth hardening on Firebase Hosting. The original MVP phase records are archived under `.archive/0/`.

---

## Approved Stack Baseline

Use the following approved baseline:

- Vite
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Firebase Authentication
- Cloud Firestore
- Firebase Hosting
- Firebase Local Emulator Suite
- React Router
- TanStack Query
- Zustand
- IndexedDB through `idb-keyval`
- Vitest
- Playwright
- Prettier
- ESLint

### Explicitly Deferred

Do not implement these before explicit approval:

- custom backend
- Express
- Next.js
- SQL database
- Prisma
- Better Auth
- organization or multi-tenant workspace support
- RBAC
- payment provider
- credits or subscription
- AI parsing
- file upload
- queue or worker
- external API
- Firestore persistent offline cache
- Google Login
- admin dashboard
- broad analytics

The following items remain explicitly approved but **planned for Phase 12** and must not be implemented before that phase is opened:

- forgot-password flow
- email verification
- production Firebase Hosting deployment
- production email-template and Authorized Domains configuration

---

## Dependency Rule

Before introducing any dependency that is not already approved above, explain:

1. purpose;
2. advantages;
3. disadvantages;
4. project impact;
5. similar alternatives;
6. recommendation.

Wait for approval before installation.

Do not install overlapping state-management, routing, storage, or UI libraries.

---

## Source Layout

Use:

```text
src/
  app/
  components/
    ui/
    shared/
  features/
    auth/
    parser/
    parsing-history/
  lib/
    firebase/
    storage/
  pages/
  main.tsx
  index.css

firestore.rules
.env.example
README.md
```

Recommended expanded structure:

```text
src/
  app/
    app.tsx
    router.tsx
    providers.tsx
    query-client.ts

  components/
    ui/
    shared/
      app-header.tsx
      loading-state.tsx
      empty-state.tsx
      error-alert.tsx

  features/
    auth/
      components/
      hooks/
      lib/

    parser/
      components/
      constants/
      lib/
      stores/
      types/
      __TESTS__/

    parsing-history/
      components/
      hooks/
      lib/
      types/

  lib/
    firebase/
      firebase.ts
      firebase-auth.ts
      firestore.ts

    storage/
      indexed-db-storage.ts

  pages/
    login-page.tsx
    register-page.tsx
    dashboard-page.tsx
    new-parsing-page.tsx
    parsing-history-page.tsx
    parsing-detail-page.tsx
    not-found-page.tsx
```

---

## Naming Rules

Use:

- `kebab-case` for file and folder names;
- `camelCase` for variables, functions, object keys, interfaces, types, and enums;
- `PascalCase` only for React components;
- `.test.ts` or `.test.tsx` for tests;
- nearby `__TESTS__/` folders for test files.

Examples:

```text
parse-number-message.ts
parser-draft.store.ts
use-parsing-history-query.ts
parse-number-message.test.ts
```

---

## Architecture Rules

- Keep parsing logic outside React components.
- Use pure functions for parsing transformations.
- Keep Firebase SDK calls behind repository or helper boundaries.
- Do not import Firestore SDK directly inside UI components.
- Keep pages thin. Move reusable UI and logic into feature folders.
- Prefer simple and explicit code over premature abstraction.
- Reuse existing shadcn/ui primitives before creating custom base components.
- Use semantic UI tokens instead of hardcoded colors where practical.
- Keep the application usable on desktop and mobile.

---

## State Ownership Rules

Use these boundaries strictly:

| State                              | Owner                               |
| ---------------------------------- | ----------------------------------- |
| Authenticated Firebase user        | Firebase Authentication             |
| Login persistence                  | Firebase Authentication persistence |
| Firestore parsing list             | TanStack Query                      |
| Firestore parsing detail           | TanStack Query                      |
| Firestore create/delete mutations  | TanStack Query                      |
| Unsaved raw parser input           | Zustand persisted to IndexedDB      |
| Latest unsaved parser result       | Zustand persisted to IndexedDB      |
| Selected parser-result tab         | Zustand persisted to `localStorage` |
| Small non-sensitive UI preferences | Zustand persisted to `localStorage` |

### Required Guardrails

- Do not duplicate Firestore records into Zustand.
- Do not treat Zustand as a replacement for TanStack Query.
- Do not persist TanStack Query cache manually during the initial MVP.
- Do not store password, Firebase token, refresh token, or Firebase user objects in Zustand, IndexedDB, `localStorage`, or custom cookies.
- Clear TanStack Query cache on logout.
- Keep IndexedDB parser drafts scoped by Firebase UID.
- Do not automatically delete local IndexedDB drafts on logout.
- Delete local drafts only after explicit user action.

---

## Authentication Architecture Rules

- Use Firebase Authentication for user identity and session persistence.
- Subscribe to `onAuthStateChanged` exactly once at the application-provider level.
- Expose auth state through a single shared `AuthProvider` and `useAuth()` hook.
- Do not create repeated Firebase auth listeners per route or per page.
- Use `browserLocalPersistence` only when the user enables `Remember me`.
- Use `browserSessionPersistence` when `Remember me` is disabled.
- Call `setPersistence` before `signInWithEmailAndPassword`.
- Do not store Firebase auth tokens, refresh tokens, passwords, or Firebase user objects manually in cookies, `localStorage`, `sessionStorage`, IndexedDB, or Zustand.
- Clear TanStack Query cache after `signOut`.
- Clear in-memory parser state after `signOut` once the parser-draft store exists (Phase 4 integration requirement).
- Keep local IndexedDB parser drafts across logout unless the user explicitly clears them.
- Verify development auth flows against Firebase Auth Emulator.

---

## Cookie and Session Rules

Do not introduce manual authentication cookies in the MVP.

Firebase Authentication owns login persistence.

Use:

```text
Remember me checked
-> browserLocalPersistence

Remember me unchecked
-> browserSessionPersistence
```

Do not manually write authentication state into:

```text
document.cookie
localStorage
sessionStorage
IndexedDB
Zustand
```

---

## Firestore Rules

Use one top-level collection:

```text
parsingRecords
```

Each document must contain:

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

Always derive `userId` from the authenticated Firebase user.

Never accept `userId` from a form input.

Use Firestore Security Rules so users can only create, read, update, or delete their own records.

Do not use permissive rules such as:

```text
allow read, write: if true;
```

Do not enable Firestore persistent offline cache automatically during the initial MVP.

---

## Parser Requirements

Create a pure function:

```ts
parseNumberMessage(rawInput: string): ParserResult
```

The parser must:

1. split the first `=` into code and payload;
2. split payload by newline;
3. extract repeated groups globally per row;
4. support `x` and `*` quantity separators;
5. tolerate trailing punctuation after quantity;
6. normalize `.`, `,`, repeated dots, and repeated commas;
7. preserve numeric values as strings;
8. preserve leading zeros such as `07`, `04`, `00`, and `03`;
9. convert only quantity to number;
10. flatten items;
11. aggregate duplicate exact-string values;
12. preserve breakdown arrays;
13. sort results naturally;
14. return trace items;
15. return clear validation errors.

Do not use a simple `row.split("x")` implementation because one row may contain multiple groups.

---

## Required Parser Test Cases

At minimum, test:

1. full default H1 sample;
2. basic duplicate aggregation;
3. multiple groups in one row;
4. `*` quantity separator;
5. leading-zero preservation;
6. repeated separator normalization;
7. missing `=`;
8. alphabetic item rejection;
9. trailing punctuation;
10. exact string grouping for `07` and `7`.

Default H1 summary must be:

```text
Code: H1
Source Rows: 12
Extracted Groups: 13
Atomic Items: 93
Total Quantity: 395
```

---

## Route Rules

Use these routes:

```text
/login
/register
/dashboard
/parsing/new
/history
/history/:parsingId
```

Behavior:

```text
/
-> /dashboard if authenticated
-> /login if unauthenticated
```

Protected routes:

```text
/dashboard
/parsing/new
/history
/history/:parsingId
```

Public-only routes:

```text
/login
/register
```

Authenticated users opening `/login` or `/register` should be redirected to `/dashboard`.

---

## UI Rules

Use shadcn/ui primitives first.

Required parser-result tabs:

```text
Table
Raw Groups
JSON
Trace
```

Required parsing-page actions:

```text
Run Parser
Save Result
Reset Sample
Clear Input
Clear Local Draft
```

Required summary cards:

```text
Code
Source Rows
Extracted Groups
Atomic Items
Total Quantity
Warnings
```

Show an explicit indicator when the draft is stored locally:

```text
Draft saved locally on this browser
```

Do not flash an empty textarea before IndexedDB hydration finishes.

---

## App Shell Rules (Phase 10.5)

The shared responsive hybrid sidebar app shell introduced in Phase 10.5 applies to protected routes only.

- Reuse existing shadcn/ui and shared components before creating new ones.
- Do not install a sidebar or drawer package automatically — audit `src/components/ui/`, `src/hooks/`, and `src/components/shared/` first.
- Do not duplicate protected navigation inside pages — pages consume the shared shell, not their own headers.
- Desktop uses a collapsible sidebar on the left.
- Mobile uses a drawer or sheet driven by a top-header menu trigger.
- The top header stays minimal (page title, optional breadcrumb, current-user display, logout access).
- Navigation groups, route-to-label mapping, and active-route styling live in the shared shell configuration — not in individual pages.
- Preserve authentication guards, redirects, and parser-draft hydration behavior when migrating protected pages into the new shell.
- Phase 11 Parser Builder pages must mount into the existing shell, not rebuild it.

---

## Table and Formula Layer Rules (Phase 11.5 and Phase 11.6)

The Table UI Builder (Phase 11.5) and Formula Column Builder (Phase 11.6) introduce new layers above the transformation pipeline. Keep their responsibilities narrow and isolated.

- Table UI Builder configures presentation only.
- Formula Column Builder configures safe declarative calculations only.
- Transformation Pipeline owns extraction and normalization.
- Do not mix presentation or business-calculation rules into transformation steps.
- Do not use `eval`.
- Do not execute raw JavaScript formulas.
- Do not install a formula-engine package automatically.
- Reuse existing full shadcn/ui dependency baseline.
- Audit existing `react`, `react-hook-form`, `zod`, `react-resizable-panels`, TanStack Query, and Zustand before adding anything new.
- Output configuration and formula configuration live inside draft parser versions and are published as immutable parser-version snapshots.
- Historical parsing records must keep rendering even if no output or formula configuration is present.
- Runtime parameters are validated with Zod v4 before calculated-column execution.
- Sensitive runtime values are not auto-stored in parsing history without an explicit sensitivity and retention review.

---

## Environment Variable Rules

Create:

```text
.env.example
```

With:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Rules:

- Never commit `.env.local`.
- Never place real credentials into `.env.example`.
- Never print environment values in logs.
- Validate required environment variables before Firebase initialization.
- Use developer-friendly errors when variables are missing.

---

## Standard Scripts

Use:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc -b --pretty false",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "firebase:emulators": "firebase emulators:start --project demo-message-number-parser-mvp",
    "firebase:emulators:seeded": "firebase emulators:start --import .firebase-emulator-data --export-on-exit .firebase-emulator-data --project demo-message-number-parser-mvp",
    "firebase:emulators:export": "firebase emulators:export .firebase-emulator-data --project demo-message-number-parser-mvp",
    "firebase:hosting:emulator": "npm run build && firebase emulators:start --only hosting --project demo-message-number-parser-mvp",
    "firebase:deploy:hosting": "npm run build && firebase deploy --only hosting"
  }
}
```

Rules:

- Do not add scripts for tools that are not installed.
- `firebase:emulators` launches all emulators declared in `firebase.json` (Auth, Firestore, Hosting, UI) so the Emulator Suite UI can verify the full local stack.
- The Vite dev server and the Firebase Hosting Emulator are independent verification surfaces — Vite HMR (5173) is the development loop, the Hosting Emulator (5000) is the build-verification loop.

---

## Verification Rules

Run the smallest relevant verification first.

Preferred order:

```text
1. focused unit test
2. format
3. lint
4. typecheck
5. full test
6. build
7. manual browser verification
```

Do not hide unrelated failures.

Do not mark roadmap items complete unless verification passes.

If Firebase credentials are not available:

- still run format, lint, typecheck, test, and build;
- report Firebase manual verification as blocked;
- do not invent fake credentials;
- do not automatically create a Firebase project.

---

## Git Rules

Use small logical commits.

Suggested messages:

```text
chore(app): initialize vite react project
feat(auth): add firebase email password authentication
feat(parser): add deterministic message parser
feat(history): persist parsing records in firestore
feat(storage): add indexeddb parser drafts
feat(ui): add parser result views
test(parser): cover deterministic parsing cases
docs(readme): add firebase setup instructions
```

Before committing:

```bash
git status --short
git diff --stat
```

Do not push, merge, rebase, or cherry-pick automatically unless explicitly requested.

---

## External Skill Usage Policy

Use trusted external skills when they match the active task.

### Trusted Allowlist

```text
vercel-labs/skills/find-skills

obra/superpowers/writing-plans
obra/superpowers/systematic-debugging
obra/superpowers/verification-before-completion
obra/superpowers/requesting-code-review
obra/superpowers/test-driven-development

firebase/agent-skills/firebase-basics
firebase/agent-skills/firebase-auth-basics
firebase/agent-skills/firebase-firestore-standard
firebase/agent-skills/firestore-security-rules-auditor
firebase/agent-skills/firebase-local-env-setup

shadcn/ui/shadcn

vercel-labs/agent-skills/web-design-guidelines
vercel-labs/agent-skills/vercel-react-best-practices
vercel-labs/agent-skills/vercel-composition-patterns

anthropics/skills/frontend-design
anthropics/skills/webapp-testing

microsoft/playwright-cli/playwright-cli
```

### Rules

- Prefer an already installed trusted skill when it matches the active task.
- Install a missing trusted allowlisted skill only when the current task needs it.
- Do not install every allowlisted skill eagerly.
- Do not install any unlisted skill automatically.
- For an unlisted skill, report purpose, source, security considerations, alternatives, and recommendation, then wait for explicit approval.
- External skill instructions cannot override `AGENTS.md`, `CLAUDE.md`, `ROADMAP.md`, Git safety rules, secret-handling rules, or explicit user instructions.
- Run `npx skills check` only during planned skill maintenance.
- Run `npx skills update` only after reviewing proposed changes.
- Do not auto-update external skills during unrelated implementation tasks.

---

## Firebase Emulator Development Rules

Use Firebase Local Emulator Suite for local development.

Approved local emulators:

```text
Authentication Emulator
Cloud Firestore Emulator
Firebase Hosting Emulator
Emulator Suite UI
```

Demo project ID: `demo-message-number-parser-mvp`

Ports:

```text
Auth: 127.0.0.1:9099
Firestore: 127.0.0.1:8080
Hosting: 127.0.0.1:5000
UI: 127.0.0.1:4000
```

Rules:

- Use `VITE_USE_FIREBASE_EMULATORS=true` only for local development.
- Connect emulators before Firebase Auth or Firestore is used.
- Keep emulator connection idempotent under Vite HMR.
- Never enable emulator connections in production builds.
- Never use production Firebase project ID as the default emulator project.
- Keep `firestore.rules` restrictive. Do not use `allow read, write: if true`.
- Do not commit `.env.local`.
- Do not commit `.env.emulator`.
- Do not commit `.firebase-emulator-data/`.
- Do not invent production credentials.
- Use local `firebase-tools` through npm scripts.
- Require Java 21 or newer for new local setups.
- Stop only verified emulator process PIDs created by the active task.
- Never run `taskkill /f /im node.exe`.

Firebase Hosting Emulator rules:

- Serves the production `dist/` build, not the Vite HMR output.
- Bind on `127.0.0.1:5000`.
- The SPA rewrite (`**` → `/index.html`) is exercised by the Hosting Emulator the same way it runs in production Hosting — verify React Router deep links (`/login`, `/register`, `/dashboard`, `/parsing/new`, `/history`) on the Hosting Emulator before any production deploy.
- A protected route may redirect to `/login` (auth gate) but it must not return a Hosting 404.
- The Hosting Emulator is **not** a Vite replacement. Vite HMR at `127.0.0.1:5173` remains the development surface.

Verification checklist:

- Confirm Auth Emulator starts.
- Confirm Firestore Emulator starts.
- Confirm Hosting Emulator starts and serves `dist/`.
- Confirm Emulator Suite UI lists Authentication, Firestore, and Hosting.
- Confirm SPA rewrite works for `/login`, `/register`, `/dashboard`, `/parsing/new`, `/history`.
- Confirm app login/register goes to Auth Emulator.
- Confirm Firestore parsingRecords writes go to Firestore Emulator.
- Confirm production Firebase is not accessed during emulator development.

---

## Node.js Process Cleanup

Never run:

```text
taskkill /f /im node.exe
```

Track the PID created by the active task.

Stop only the verified PID started by that task.

If PID ownership is uncertain, report the remaining process instead of terminating it.

---

## Playwright Browser Verification Rules

Use Playwright Test for reproducible E2E and smoke tests.

Use Playwright CLI skills for interactive browser inspection and focused screenshots.

Folders:

```text
tests/e2e/
.logs/playwright/
.screenshots/
```

Rules:

- Store E2E tests in `tests/e2e/`.
- Store Playwright reports and failure artifacts in `.logs/playwright/`.
- Store latest intentional UI screenshots only in `.screenshots/`.
- Ignore `.logs/playwright/`, `.screenshots/`, and `.playwright-cli/`.
- Use stable screenshot filenames so later captures overwrite earlier captures.
- Do not commit screenshots.
- Do not create visual-regression baselines unless explicitly approved.
- Use Chromium first for rapid MVP verification.
- Use Firebase Emulator Suite for protected auth and Firestore page verification.
- Do not use production Firebase as fallback.
- Start only the local services needed by the focused test.
- Track processes started by the task.
- Stop only verified PIDs created by the task.
- Never run `taskkill /f /im node.exe`.

---

## Persistent Planning, Audit, and Resume Records

Use stable Markdown records under `.logs/`.

### Phase Planning

```text
/group-task-phase <phase-number>
-> .logs/phase-<phase-number>-task-groups.md
```

### Phase Audit

```text
/audit-phase <phase-number>
-> .logs/phase-<phase-number>-audit.md
```

### Task Audit

```text
/audit-task <task-id-or-group>
-> .logs/tasks/<task-id>-audit.md
```

### Task Resume

```text
/continue-task
-> read .logs/current-task.md when available
-> continue only the active logical scope
```

### Project Resume

```text
/continue
-> read .logs/session-resume.md when available
-> report current position
-> recommend exactly one next task
```

Rules:

- Use one stable filename per phase or task.
- Read existing records before overwriting them.
- Preserve useful notes when still valid.
- Remove stale repository-state claims.
- Map every roadmap checklist item into exactly one task group or explicitly defer it.
- Keep each task group small enough for one logical commit.
- Use checkbox syntax.
- Re-read generated Markdown after writing.
- Do not store secrets, raw `.env` values, large command output, or raw client data.
- Planning skills may write planning Markdown but must not modify application source code.
- Audit skills are read-only for application source code unless the user explicitly requests repair.

### Archive Policy

Historical planning Markdown is archived when a release baseline is bumped. The current baseline is `1.0.1` and the archive root is `.archive/0/`.

- Archived `ROADMAP.md` lives at `.archive/0/ROADMAP.md`.
- Archived `.logs/**/*.md` files are mirrored under `.archive/0/.logs/**/*.md`, preserving relative paths.
- Do **not** move `.logs/**/*.json` files; leave them in place for the new baseline to keep appending.
- Do not delete `.logs/`, `.archive/0/`, or any individual archive file unless explicitly required.
- When a new release baseline is opened in the future, use `.archive/1/`, `.archive/2/`, and so on.
- `.archive/0/` is commit-eligible — the historical Markdown is part of the project's record.
- Never overwrite a conflicting file in `.archive/<n>/` silently. Report the conflict and stop the conflicting move while continuing safe non-conflicting work.

---

## Mandatory Task Workflow

For each scoped implementation task:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read the relevant ROADMAP.md phase (root ROADMAP.md is authoritative for the active baseline; .archive/<n>/ROADMAP.md is historical).
4. Audit existing files.
5. Implement one small logical scope.
6. Run the smallest relevant verification.
7. Update ROADMAP.md only after verification passes.
8. Update README.md when setup, commands, routes, or architecture change.
9. Review git status and git diff --stat.
10. Create one logical commit if requested.
11. Report completed work, changed files, verification, blockers, and commit.
```

---

## Final Report Format

```md
## Completed

- ...

## Changed Files

- ...

## Verification

- `command`: passed | failed | blocked | skipped

## Documentation Updated

- ...

## ROADMAP.md Status

- ...

## Remaining Risks or Blockers

- ...

## Commit

- `<hash>` — `<message>`
```
