# Message Number Parser MVP

> Current package version: **1.0.1**
>
> Active roadmap: [`ROADMAP.md`](ROADMAP.md) (Phase 8 — Release Reset, Archive Migration, and Hosting Emulator Baseline).
> Historical roadmap: [`.archive/0/ROADMAP.md`](.archive/0/ROADMAP.md) (Phases 0–7).

Standalone browser-based app that turns a semi-structured number message into an auditable, aggregated table. Runs the parser locally in the browser, optionally saves results to Cloud Firestore for personal history.

Core journey:

```text
Register -> Login -> Dashboard -> Paste -> Run Parser -> Inspect -> Save -> History
```

There is no custom backend. Firebase Authentication, Cloud Firestore, and Firebase Hosting are the only server dependencies.

> For the full operating rules, stack baseline, state-ownership boundaries, parser contract, and deferred-feature list, see [`AGENTS.md`](AGENTS.md). For the active phased implementation plan and progress, see [`ROADMAP.md`](ROADMAP.md). For the archived Phase 0–7 plan, see [`.archive/0/ROADMAP.md`](.archive/0/ROADMAP.md).

## Stack

- Vite, React 19, TypeScript
- Tailwind CSS v4 + shadcn/ui (Base UI primitives)
- Firebase Authentication, Cloud Firestore, **Firebase Hosting**, Firebase Local Emulator Suite
- React Router, TanStack Query, Zustand
- IndexedDB via `idb-keyval`
- Vitest + Testing Library, Prettier, ESLint
- `firebase-tools` (project-local dev dependency)

## Screenshots

Placeholder slots for the four core screens. Capture locally and reference from this section — the `.screenshots/` directory is git-ignored and no images are committed.

| Screen                         | Path to capture                   |
| ------------------------------ | --------------------------------- |
| Dashboard                      | `.screenshots/dashboard.png`      |
| New Parsing (with sample data) | `.screenshots/new-parsing.png`    |
| History (with sample data)     | `.screenshots/history.png`        |
| Parsing Detail                 | `.screenshots/parsing-detail.png` |

### Capturing screenshots

1. Start the Firebase emulators: `npm run firebase:emulators`.
2. In `.env.local`, set `VITE_USE_FIREBASE_EMULATORS=true` (then restart `npm run dev`).
3. Open the app and register a test user.
4. Paste the default H1 sample into the New Parsing page, run the parser, and save the result so the History and Parsing Detail pages have data.
5. Navigate to each page above and save a `.png` (browser DevTools → responsive mode, ~1280×800, is a good default).
6. Drop the files into `.screenshots/`. They are git-ignored, so they stay local.

## Prerequisites

- Node.js (version compatible with Vite 8 — see [Vite's requirements](https://vite.dev/guide/))
- npm

## Setup

Install dependencies:

```bash
npm install
```

Then choose a development mode:

- **Local emulator mode (recommended for most development):** see [Firebase Emulator Development](#firebase-emulator-development). One command runs both Vite and the emulators.
- **Production Firebase mode:** copy `.env.example` to `.env.local`, fill in your Firebase project values, then start Vite with `npm run dev:web` (you must also update `npm run dev` to skip the emulators, or simply use the manual flow described in [Firebase Emulator Development](#firebase-emulator-development)).

See [Firebase Setup](#firebase-setup) below for the production-mode walk-through.

## Scripts

| Command                             | What it does                                                                             |
| ----------------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`                       | Start Firebase Emulator Suite and Vite together                                          |
| `npm run dev:web`                   | Start the Vite dev server only (emulator must already run)                               |
| `npm run dev:seeded`                | Start emulators (with persisted data) and Vite together                                  |
| `npm run build`                     | Type-check (`tsc -b`) and produce a production build in `dist/`                          |
| `npm run preview`                   | Preview the production build locally                                                     |
| `npm run lint`                      | Run ESLint                                                                               |
| `npm run typecheck`                 | Run `tsc -b --pretty false`                                                              |
| `npm run test`                      | Run Vitest once (excludes `*.rules.test.ts`; they need the Firestore Emulator)           |
| `npm run test:watch`                | Run Vitest in watch mode                                                                 |
| `npm run test:rules`                | Run the Firestore rules test suite — requires the Firestore Emulator on `127.0.0.1:8080` |
| `npm run typecheck:rules`           | Type-check only the rules-test files (uses `tsconfig.rules.json`)                        |
| `npm run format`                    | Format the repository with Prettier                                                      |
| `npm run format:check`              | Verify Prettier formatting (CI-friendly)                                                 |
| `npm run firebase:emulators`        | Start Auth + Firestore + Hosting emulators locally                                       |
| `npm run firebase:emulators:seeded` | Start emulators with local data persistence                                              |
| `npm run firebase:emulators:export` | Export emulator data manually                                                            |
| `npm run firebase:hosting:emulator` | Build and start the Hosting Emulator (`127.0.0.1:5000`)                                  |
| `npm run firebase:deploy:hosting`   | Build and deploy Hosting to a Firebase project                                           |
| `npm run test:e2e`                  | Run Playwright E2E tests (Chromium)                                                      |
| `npm run test:e2e:headed`           | Run Playwright tests in headed mode                                                      |
| `npm run test:e2e:ui`               | Open the Playwright UI                                                                   |
| `npm run test:e2e:report`           | Open the Playwright HTML report                                                          |
| `npm run playwright:install`        | Install the Chromium browser for Playwright                                              |

Run a single test file:

```bash
npm run test -- src/features/parser/lib/__TESTS__/parse-number-message.test.ts
```

Verification order for a change: focused unit test -> format -> lint -> typecheck -> full test -> build -> manual browser verification.

## Source Layout

```text
src/
  app/           # app.tsx, router.tsx, providers.tsx, query-client.ts
  components/    # ui/ (shadcn) + shared/ (loading/empty/error)
  features/
    auth/           # components, hooks, lib
    parser/         # components, constants, lib, stores, types, __TESTS__/
    parser-config/  # Phase 9 — types, repositories, hooks, built-in parsers
    parsing-history/
  lib/
    firebase/    # firebase.ts, firebase-auth.ts, firestore.ts
    query/       # query-keys.ts (TanStack Query key factory)
    storage/     # indexed-db-storage.ts (idb-keyval adapter, UID-scoped)
  pages/         # login, register, dashboard, new-parsing, parsing-history, parsing-detail
  test/          # vitest setup + smoke test
  main.tsx
  index.css
```

Conventions: `kebab-case` files and folders, `camelCase` variables/functions/types, `PascalCase` React components only, tests in nearby `__TESTS__/` folders.

## Built-in vs User-Created Parser Presets

The parser-config domain (Phase 9) introduces two kinds of parser
identities, and it is worth keeping the distinction clear:

- **Built-in presets** ship with the application and live in an
  in-memory registry at
  `src/features/parser-config/lib/built-in-parsers.ts`. The H1 parser
  (`parseNumberMessage`) is the only entry today. Built-in presets
  cannot be created, updated, or deleted by any client — `firestore.rules`
  rejects any write that has `builtIn: true` on a `parserPresets/{id}`
  document, and the in-memory registry is the runtime source of truth
  for the executor. To execute a built-in parser from the UI, call
  `executeBuiltInParser("h1", rawInput)` from
  `src/features/parser-config/lib/built-in-parser.helpers.ts`.
- **User-created presets** live in Firestore under
  `parserPresets/{parserPresetId}` and follow the per-user isolation
  rules from G4. The user owns the preset, its draft and published
  versions, and its example cases. The Parser Builder UI (Phase 11)
  will create, list, and execute these.

Phase 11 will add a parser-picker on `/parsing/new` that lets the user
choose between a built-in parser and one of their own published
parser versions. Until that lands, `/parsing/new` continues to call
`parseNumberMessage` directly and the built-in registry is a pure
module that no UI yet consumes — but Phase 11 code can import
`BUILT_IN_PARSERS` and the helpers from `@/features/parser-config`
without further plumbing.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the values for your Firebase Web app. Never commit `.env.local`.

| Variable                            | Purpose                                                                |
| ----------------------------------- | ---------------------------------------------------------------------- |
| `VITE_USE_FIREBASE_EMULATORS`       | `"true"` connects the SDK to local emulators in dev; default `"false"` |
| `VITE_FIREBASE_API_KEY`             | Firebase Web API key                                                   |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Auth domain (`<project>.firebaseapp.com`)                              |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project id                                                    |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Cloud Storage bucket                                                   |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM sender id                                                          |
| `VITE_FIREBASE_APP_ID`              | Firebase app id                                                        |

The app validates required env vars before Firebase initialization and surfaces a developer-friendly error if any are missing. Env values are never logged.

## Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com/).
2. **Enable Email/Password sign-in** under _Build → Authentication → Sign-in method_. This is required by Phase 2 (Authentication) and does not need to be wired up yet.
3. **Create a Cloud Firestore database** under _Build → Firestore Database → Create database_. Choose **Production mode** and select a region close to your users. The default `nam5` (United States) is fine for the MVP.
4. **Register a Web app** under _Project settings → General → Your apps → Add app → Web_ (`</>` icon). Copy the six config values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) into your local `.env.local`:
   ```bash
   cp .env.example .env.local
   # then edit .env.local and paste the values
   ```
5. **Publish the security rules** from the repo root:

   ```bash
   firebase deploy --only firestore:rules
   ```

   Or open _Firestore Database → Rules_ in the console, paste the contents of [`firestore.rules`](firestore.rules), and click **Publish**. The rules isolate every document in the `parsingRecords` collection by `request.auth.uid` — users can only read, write, update, and delete their own records.

   > The rules file is the source of truth. Re-run `firebase deploy --only firestore:rules` after any rule change.

### Firestore Persistent Offline Cache

**Intentionally disabled.** The MVP does not call `enableIndexedDbPersistence` or `enableMultiTabIndexedDbPersistence`. Drafts live in browser IndexedDB via `idb-keyval` (scoped by Firebase UID) but Firestore reads and writes go straight to the network. Trusted-device offline cache is in the deferred backlog.

### Troubleshooting

- `FirebaseEnvError: Missing required Firebase environment variable(s): ...` — open `.env.local` and fill in every key listed in the error. The error message lists the missing key names; it never includes your values.
- `permission-denied` from Firestore — confirm you ran `firebase deploy --only firestore:rules` after editing `firestore.rules`, and that you are signed in.
- HMR re-initializes the Firebase app? — no, `getApps().length ? getApp() : initializeApp(...)` guarantees a single app instance per page.

### Deploy to Firebase Hosting

1. Build the production bundle:

   ```bash
   npm run build
   ```

2. Deploy Hosting (and optionally the security rules together):

   ```bash
   npm run firebase:deploy:hosting
   ```

   You can also run `firebase deploy --only hosting` or deploy everything with `firebase deploy`.

See the [Hosting Emulator section](#hosting-emulator) in the Emulator Development section below for local build-and-preview before deploying.

## Firebase Emulator Development

Local development runs the Firebase Emulator Suite and Vite together through `concurrently`. The recommended command is:

```bash
npm run dev
```

This starts the Auth + Firestore emulators and the Vite dev server in a single terminal. Stop everything with `Ctrl+C`.

### Prerequisites

- Node.js
- npm
- Java 21 or newer (required by the Firestore Emulator)

### Initial Setup

Create the local emulator env file from the committed template:

```powershell
Copy-Item .env.emulator.example .env.emulator
```

(`.env.emulator` is gitignored.)

### Start Development

```bash
npm run dev
```

This launches:

```text
Firebase Auth Emulator       http://127.0.0.1:9099
Cloud Firestore Emulator     http://127.0.0.1:8080
Firebase Emulator Suite UI   http://127.0.0.1:4000
Vite Web App                 http://127.0.0.1:5173
```

`vite --mode emulator` reads `.env.emulator` (in addition to `.env.local`). When `VITE_USE_FIREBASE_EMULATORS=true` is set, the app connects to the local emulators automatically.

### Persisted Local Emulator Dataset

To keep local Auth users and Firestore documents across sessions:

```bash
npm run dev:seeded
```

This imports `.firebase-emulator-data/` on start and exports on clean exit.

To initialize a fresh data folder, run `npm run firebase:emulators` once, exercise the flows, then `npm run firebase:emulators:export`.

### Run Vite Only (emulator already running)

```bash
npm run dev:web
```

Use this only when the Firebase Emulator Suite is already running separately (for example during Playwright E2E).

### Emulator Addresses

```text
Auth Emulator       127.0.0.1:9099
Firestore Emulator  127.0.0.1:8080
Emulator UI         127.0.0.1:4000
Hosting Emulator    127.0.0.1:5000
Demo Project ID     demo-message-number-parser-mvp
```

### Hosting Emulator

The Firebase Hosting Emulator serves the production build (`dist/`) the same way Firebase Hosting does in production, including the SPA rewrite (`**` → `/index.html`) that protects React Router deep links. Use it to validate the build artifact before deploying.

```bash
npm run firebase:hosting:emulator
```

This runs `npm run build` and then `firebase emulators:start --only hosting --project demo-message-number-parser-mvp`. The local app is served at:

```text
http://127.0.0.1:5000
```

The Hosting Emulator is **not** a Vite replacement. Vite HMR at `http://127.0.0.1:5173` remains the development surface. Use the Hosting Emulator for build-validation and SPA rewrite verification.

To preview the bundled build without the SPA rewrite semantics of the Hosting Emulator, `npm run preview` is also available.

The Vite HMR dev server (`5173`) and the Hosting Emulator (`5000`) can run side-by-side — they bind to different ports.

### SPA Rewrites and React Router Deep Links

`firebase.json` configures the standard SPA rewrite:

```json
"rewrites": [
  { "source": "**", "destination": "/index.html" }
]
```

This means requests to `/login`, `/register`, `/dashboard`, `/parsing/new`, `/history`, etc. all resolve to `/index.html` on the Hosting Emulator and in production Hosting — React Router takes over and renders the right page. A protected route may still redirect to `/login` (auth gate), but it will never 404 on the Hosting Emulator.

### Safety Notes

- Local development uses the demo project ID `demo-message-number-parser-mvp`. Production credentials must never be used in emulator mode.
- `VITE_USE_FIREBASE_EMULATORS=true` is for local development only. Production builds must keep it `false`.
- Never commit `.env.emulator`.
- Never commit `.env.local`.
- Never commit `.firebase-emulator-data/`.
- Keep Firestore rules restrictive.

## Status

Active phase: **Phase 8 — Release Reset, Archive Migration, and Hosting Emulator Baseline** (see [`ROADMAP.md`](ROADMAP.md)).

Phases 0–7 (original MVP) are complete and archived at [`.archive/0/ROADMAP.md`](.archive/0/ROADMAP.md). The package version has been reset to **1.0.1**, the Firebase Hosting Emulator is configured on `127.0.0.1:5000` (build preview of `dist/`), and `firebase:emulators` now launches the Auth + Firestore + Hosting emulators. Forgot-password and email-verification UI is **not** implemented yet — it is scoped for Phase 12.

## Phase 2 Routes

Phase 2 wires email-and-password authentication and route protection. Routes available in the app:

```text
/                  -> /dashboard if authed, /login otherwise
/login             public-only
/register          public-only
/dashboard         protected
/parsing/new       protected (Phase 5)
/history           protected (placeholder for Phase 6)
/history/:parsingId protected (placeholder for Phase 6)
/history/:id       protected (placeholder for Phase 6)
```

## Parser workflow (Phase 5)

- **Drafts.** The parser page hydrates a UID-scoped IndexedDB draft on mount, so the in-progress message and last result are restored after a refresh. The draft is cleared on logout and via the in-page **Clear draft** button.
- **Run parser.** Clicking **Run parser** invokes the local deterministic parser (no Firestore yet). Invalid input is shown in an inline alert and the result view is not re-rendered.
- **Result view.** The result renders four tabs: **Table** (default), **Raw groups**, **JSON**, **Trace**. The active tab is persisted to `localStorage` via a Zustand store and restored on reload.
- **Summary.** Summary cards show total/parsed/unparsed, top-group, and zero-line metrics.
- **Header.** All authenticated pages share an `AppHeader` (logo, current page title, user menu, sign-out).

The auth flow:

```text
onAuthStateChanged  -> AuthProvider  -> useAuth() { user, isLoading, isAuthenticated }
```

- One app-level `AuthProvider` subscribes to `onAuthStateChanged`. Pages, guards, and forms read auth state through `useAuth()`.
- `ProtectedRoute` redirects guests to `/login`.
- `PublicOnlyRoute` redirects signed-in users from `/login` and `/register` to `/dashboard`.
- `Remember me` toggles `browserLocalPersistence` (checked) vs `browserSessionPersistence` (unchecked). `setPersistence` runs before `signInWithEmailAndPassword`.
- Logout calls `auth.signOut()`, clears the TanStack Query cache, and navigates to `/login`. No auth token is persisted manually.

## Phase 2 Auth Emulator Verification

The Phase 2 exit criteria require verifying register/login/logout/redirects/persistence against the Firebase Auth Emulator.

1. Create the emulator env file:

   ```powershell
   Copy-Item .env.emulator.example .env.emulator
   ```

   This sets `VITE_USE_FIREBASE_EMULATORS=true` and demo project credentials.

2. Run the unified dev command:

   ```bash
   npm run dev
   ```

   This starts the emulators and Vite in one terminal.

3. Alternatively, start emulators manually in one terminal (`npm run firebase:emulators`) then the Vite app in another (`npm run dev:web`).

4. Open `http://127.0.0.1:5173` and exercise the journey:

   ```text
   / -> redirected to /login
   /register -> register with a new email
   /dashboard -> see the email, click "Sign out"
   / -> redirected to /login
   /login -> log back in
   ```

5. Open the Auth Emulator UI at `http://127.0.0.1:4000/auth` to confirm every register/login/logout shows up only in the Auth Emulator (never in production Firebase).

6. Test the persistence modes:

   ```text
   Sign in with "Remember me" checked -> close the tab, reopen -> still signed in (localPersistence)
   Sign in with "Remember me" unchecked -> close the tab, reopen -> signed out (sessionPersistence)
   ```

7. Confirm production Firebase is not touched: with emulators running, every auth call goes to `127.0.0.1:9099`. The emulator guard in `src/lib/firebase/firebase.ts` only connects when `VITE_USE_FIREBASE_EMULATORS=true` and `import.meta.env.DEV` is true.

## Phase 4 Local Persistence

Phase 4 added UID-scoped local persistence for parser drafts and UI preferences. No cloud writes happen in this phase.

- **Parser draft store** (`src/features/parser/stores/parser-draft.store.ts`) — Zustand store backed by an `idb-keyval` adapter. Key shape: `message-number-parser:<uid>:parser-draft`. Hydrated on auth via `useParserDraftHydration(uid)`. Cleared on logout and via `useClearLocalDraft()`.
- **UI preferences store** (`src/features/parser/stores/ui-prefs.store.ts`) — Persisted to `localStorage` under `mnp.uiPrefs.v1`. Intentionally **not** UID-scoped — UI prefs follow the browser, not the account. `skipHydration: true` is configured so a future hydration orchestration hook can drive rehydration deterministically.
- **Firestore offline cache** — still disabled (intentional). See [Firestore Persistent Offline Cache](#firestore-persistent-offline-cache).

Manual verification:

1. Sign in, open `/parsing/new`, paste a message, click **Run parser**, then refresh the page. The textarea and result should restore.
2. Open DevTools → Application → IndexedDB → `message-number-parser` → `mnp-drafts`. Confirm a single entry with key `<uid>:parser-draft`.
3. Switch the result tab to **JSON**, then refresh — the active tab should be **JSON**.
4. Click **Clear draft** (in the input card) and confirm. The textarea should empty and the IndexedDB entry should be removed.
5. Click **Sign out** in the header. The IndexedDB draft for that UID should remain (a future sign-in will re-hydrate it), but the in-memory store is reset.

## Phase 5 Parser UI Verification

Phase 5 wires the parser page UI: shared `AppHeader`, parser input, draft indicator, validation, summary cards, and a four-tab result view (Table / Raw groups / JSON / Trace). The active tab is persisted via the Phase 4 UI preferences store.

1. With the Firebase Auth + Firestore emulators running, sign in and open `/parsing/new`.
2. The header should show the app logo, the current page title, your email, and a sign-out button.
3. Type a message into the textarea, click **Run parser**. The result view should render with summary cards and the **Table** tab selected by default.
4. Click each tab (Table → Raw groups → JSON → Trace) and confirm the result view updates.
5. Refresh the page — the active tab should be restored from `localStorage`.
6. Paste an invalid message (e.g. only whitespace) and click **Run parser**. The inline alert should appear and the previous result should not be replaced.
7. Click **Clear draft** in the input card; the confirmation dialog should require explicit confirmation before clearing.
8. Resize the window to a mobile viewport (≤ 480 px) and confirm the header collapses cleanly and the result table scrolls horizontally inside its card.

## Playwright Browser Verification

Reproducible browser-based smoke tests, coding-agent browser automation skills, and a local screenshot workflow.

### Install Browser

```bash
npm run playwright:install
```

### Run Public E2E Smoke Test

```bash
npm run test:e2e
```

The Playwright config starts Vite on `127.0.0.1:5173` automatically and reuses an existing dev server when one is already running.

### Run Headed Mode

```bash
npm run test:e2e:headed
```

### Open Playwright UI

```bash
npm run test:e2e:ui
```

### Open HTML Report

```bash
npm run test:e2e:report
```

### Protected Pages

Start the Firebase Emulator Suite first:

```bash
npm run firebase:emulators
```

Then run the focused E2E test in another terminal:

```bash
npm run test:e2e
```

Never use production Firebase credentials as a fallback.

### Screenshot Storage

- Latest intentional UI screenshots: `.screenshots/`
- Failure artifacts, traces, and reports: `.logs/playwright/`

Screenshots are local review artifacts and are not committed.

### Coding-Agent Browser Skills

Install official Playwright CLI skills for the coding agent:

```bash
npx playwright-cli install --skills
```

Inspect the browser interactively:

```bash
npx playwright-cli --help
```

## Custom Skill Workflow

Project-specific commands live under:

```text
.claude/skills/
```

Custom skills may use trusted external skills when relevant.

Rules:

- install allowlisted skills only when needed;
- do not install unlisted skills automatically;
- repository rules always override external skill instructions;
- review skill updates before applying them.

See [`AGENTS.md`](AGENTS.md) -> **External Skill Usage Policy** for the full allowlist.

## AI-Assisted Planning and Audit Workflow

Phase plan:

```text
/group-task-phase 3
```

Generated file:

```text
.logs/phase-3-task-groups.md
```

Phase audit:

```text
/audit-phase 3
```

Generated file:

```text
.logs/phase-3-audit.md
```

Focused task audit:

```text
/audit-task phase-3-group-1
```

Generated file:

```text
.logs/tasks/phase-3-group-1-audit.md
```

Resume project:

```text
/continue
```

Resume interrupted task:

```text
/continue-task
```
