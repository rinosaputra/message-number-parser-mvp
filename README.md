# Message Number Parser MVP

Standalone browser-based app that turns a semi-structured number message into an auditable, aggregated table. Runs the parser locally in the browser, optionally saves results to Cloud Firestore for personal history.

Core journey:

```text
Register -> Login -> Dashboard -> Paste -> Run Parser -> Inspect -> Save -> History
```

There is no custom backend. Firebase Authentication and Cloud Firestore are the only server dependencies.

> For the full operating rules, stack baseline, state-ownership boundaries, parser contract, and deferred-feature list, see [`AGENTS.md`](AGENTS.md). For the phased implementation plan and progress, see [`ROADMAP.md`](ROADMAP.md).

## Stack

- Vite, React 19, TypeScript
- Tailwind CSS v4 + shadcn/ui (Base UI primitives)
- Firebase Authentication, Cloud Firestore
- React Router, TanStack Query, Zustand
- IndexedDB via `idb-keyval`
- Vitest + Testing Library, Prettier, ESLint

## Prerequisites

- Node.js (version compatible with Vite 8 — see [Vite's requirements](https://vite.dev/guide/))
- npm

## Setup

```bash
npm install
cp .env.example .env.local
# fill in the VITE_FIREBASE_* values from your Firebase project
npm run dev
```

Firebase Console setup steps will be documented in Phase 1 (see [`ROADMAP.md`](ROADMAP.md)). Until Phase 1 lands, the app will start but cannot authenticate or persist data.

## Scripts

| Command                | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                                       |
| `npm run build`        | Type-check (`tsc -b`) and produce a production build in `dist/` |
| `npm run preview`      | Preview the production build locally                            |
| `npm run lint`         | Run ESLint                                                      |
| `npm run typecheck`    | Run `tsc -b --pretty false`                                     |
| `npm run test`         | Run Vitest once                                                 |
| `npm run test:watch`   | Run Vitest in watch mode                                        |
| `npm run format`       | Format the repository with Prettier                             |
| `npm run format:check` | Verify Prettier formatting (CI-friendly)                        |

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
    parsing-history/
  lib/
    firebase/    # firebase.ts, firebase-auth.ts, firestore.ts
    storage/     # indexed-db-storage.ts
  pages/         # login, register, dashboard, new-parsing, parsing-history, parsing-detail
  test/          # vitest setup + smoke test
  main.tsx
  index.css
```

Conventions: `kebab-case` files and folders, `camelCase` variables/functions/types, `PascalCase` React components only, tests in nearby `__TESTS__/` folders.

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the values for your Firebase Web app. Never commit `.env.local`.

| Variable                            | Purpose                                   |
| ----------------------------------- | ----------------------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase Web API key                      |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Auth domain (`<project>.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase project id                       |
| `VITE_FIREBASE_STORAGE_BUCKET`      | Cloud Storage bucket                      |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM sender id                             |
| `VITE_FIREBASE_APP_ID`              | Firebase app id                           |

The app validates required env vars before Firebase initialization and surfaces a developer-friendly error if any are missing. Env values are never logged.

## Status

Active phase: **Phase 0 — Repository Foundation** (see [`ROADMAP.md`](ROADMAP.md)). Phases 1-7 are not started.
