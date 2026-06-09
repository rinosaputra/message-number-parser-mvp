# ROADMAP.md — Message Number Parser v1.0.1

> This roadmap is the source of truth for implementation order, progress, and deferred scope after the original MVP phases were completed.
>
> Historical implementation records from the original MVP belong under `.archive/0/`.
>
> Mark an item complete only after the relevant verification succeeds.

## Release Baseline

```text
Package version: 1.0.1
Previous roadmap: .archive/0/ROADMAP.md
Archived Markdown logs: .archive/0/.logs/**/*.md
Active roadmap: ROADMAP.md
```

## Status Convention

```md
- [ ] Not started
- [~] In progress
- [x] Completed and verified
- [!] Blocked — include the reason
```

---

# Product Direction

Evolve the completed standalone Message Number Parser MVP into a more configurable deterministic data-parsing application while preserving the current browser-first architecture.

The application must continue to support the existing simple flow:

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

The next product direction adds a configurable transformation-pipeline flow:

```text
Create Parser Preset
-> Create Draft Version
-> Add Ordered Transformation Steps
-> Paste Sample Input
-> Run Preview
-> Inspect Table, JSON, Trace, and Validation
-> Add Example Cases
-> Publish Immutable Version
-> Execute Published Version
-> Save Parsing Result
```

## Architecture Baseline to Preserve

Keep the current approved architecture unless an explicit architecture review approves a change:

```text
Vite
React
TypeScript
Tailwind CSS
shadcn/ui
Firebase Authentication
Cloud Firestore
Firebase Hosting
Firebase Local Emulator Suite
React Router
TanStack Query
Zustand
IndexedDB via idb-keyval
Vitest
Playwright
Prettier
ESLint
```

## Parsing Design Principles

- Keep parsing deterministic by default.
- Keep parsing logic isolated from React components.
- Treat the current H1 parser as a backward-compatible built-in preset.
- Represent complex parsing as an ordered transformation pipeline.
- Use pure functions for transformation steps whenever possible.
- Store parser configuration and immutable published versions in Firestore.
- Keep local unsaved drafts in Zustand + IndexedDB when appropriate.
- Keep Firestore server state in TanStack Query only.
- Preserve raw groups, aggregated rows, JSON output, warnings, and step trace for auditability.
- Validate Regex-backed steps with explicit safety limits before execution.
- Do not add a custom backend until browser execution is proven insufficient.

## Deferred Unless Explicitly Approved

- custom backend
- Cloud Functions
- SQL database
- multi-tenant organizations
- payment provider
- credits or subscription
- AI-assisted parsing
- file upload
- asynchronous workers
- OCR
- external API
- team collaboration
- role-based access
- Firestore persistent offline cache
- visual drag-and-drop graph editor

---

# Phase 8 — Release Reset, Archive Migration, and Hosting Emulator Baseline

## Goal

Start the v1.0.1 continuation cleanly, archive the completed MVP planning history, close the original browser-verification gap, and configure Firebase Hosting locally without disrupting the existing Vite development workflow.

## Checklist

### Version and Archive Migration

- [ ] Update root `package.json` version to `1.0.1`.
- [ ] Create `.archive/0/`.
- [ ] Move the previous root `ROADMAP.md` to `.archive/0/ROADMAP.md`.
- [ ] Move every Markdown file under `.logs/` recursively into `.archive/0/.logs/`, preserving its relative path.
- [ ] Do not move `.logs/*.json`.
- [ ] Keep `.logs/` available for the next phase planning, audit, and resume records.
- [ ] Add the new root `ROADMAP.md`.
- [ ] Update `AGENTS.md`, `CLAUDE.md`, and `README.md` so they point to the new active roadmap and archived historical roadmap.
- [ ] Confirm archived Markdown records remain readable.

### Firebase Hosting Baseline

- [ ] Review official Firebase Hosting and Hosting Emulator documentation.
- [ ] Add Firebase Hosting configuration to `firebase.json`.
- [ ] Configure static output directory as `dist`.
- [ ] Add SPA rewrite from `**` to `/index.html` for React Router routes.
- [ ] Configure Hosting Emulator on `127.0.0.1:5000`.
- [ ] Keep Auth Emulator on `127.0.0.1:9099`.
- [ ] Keep Firestore Emulator on `127.0.0.1:8080`.
- [ ] Keep Emulator Suite UI on `127.0.0.1:4000`.
- [ ] Preserve Vite HMR development on `127.0.0.1:5173`.
- [ ] Add a script that builds the app and starts the Hosting Emulator for deployment-style verification.
- [ ] Document the difference between Vite development and Hosting Emulator verification in `README.md`.

### Original MVP Closure

- [ ] Run the complete existing MVP journey in the browser.
- [ ] Verify register, login, logout, and remember-me mode.
- [ ] Verify default H1 sample parsing.
- [ ] Verify Table, Raw Groups, JSON, and Trace tabs.
- [ ] Verify UID-scoped IndexedDB draft restore after refresh.
- [ ] Verify explicit local-draft clearing.
- [ ] Verify Firestore save, history list, detail, and delete flows.
- [ ] Verify responsive behavior on desktop and mobile.
- [ ] Verify no raw stack trace appears in user-facing UI.
- [ ] Capture stable local screenshots under `.screenshots/`.
- [ ] Add or update protected Playwright smoke coverage against Firebase Emulator Suite.

## Required Firebase Hosting Configuration

Use equivalent configuration in `firebase.json`:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "emulators": {
    "auth": {
      "host": "127.0.0.1",
      "port": 9099
    },
    "firestore": {
      "host": "127.0.0.1",
      "port": 8080
    },
    "hosting": {
      "host": "127.0.0.1",
      "port": 5000
    },
    "ui": {
      "enabled": true,
      "host": "127.0.0.1",
      "port": 4000
    }
  }
}
```

## Recommended Scripts

Use equivalent scripts without removing the existing development commands:

```json
{
  "scripts": {
    "dev": "... existing emulator + Vite development command ...",
    "dev:web": "vite",
    "build": "tsc -b && vite build",
    "firebase:emulators": "firebase emulators:start --project demo-message-number-parser-mvp",
    "firebase:hosting:emulator": "npm run build && firebase emulators:start --only hosting --project demo-message-number-parser-mvp",
    "firebase:deploy:hosting": "npm run build && firebase deploy --only hosting"
  }
}
```

## Exit Criteria

- [ ] Root package version is `1.0.1`.
- [ ] Historical roadmap and Markdown logs are archived under `.archive/0/`.
- [ ] New root roadmap is active.
- [ ] Existing MVP client demo journey passes end-to-end.
- [ ] Vite development still works on port `5173`.
- [ ] Hosting Emulator serves the built SPA on port `5000`.
- [ ] Direct navigation to protected React Router routes does not return a Hosting 404.
- [ ] Documentation is synchronized.

---

# Phase 9 — Parser Presets, Draft Versions, and Firestore Configuration Domain

## Goal

Add a Firestore-backed configuration domain for reusable parser presets and immutable published versions while keeping the existing H1 parser backward compatible.

## Core Concepts

```text
Parser Preset
-> human-readable parser identity

Draft Parser Version
-> editable ordered transformation configuration

Published Parser Version
-> immutable snapshot used for execution and audit

Example Case
-> sample input plus expected output used for validation
```

## Firestore Collections

Use an explicit reviewed structure. A recommended starting point is:

```text
parserPresets/{parserPresetId}
parserPresets/{parserPresetId}/versions/{parserVersionId}
parserPresets/{parserPresetId}/versions/{parserVersionId}/exampleCases/{exampleCaseId}
```

Each user-owned document must include `userId`. Never accept `userId` from form input.

## Checklist

### Types and Validation

- [ ] Define parser-preset types.
- [ ] Define parser-version types.
- [ ] Define transformation-step types.
- [ ] Define example-case types.
- [ ] Define output-configuration types.
- [ ] Define parser-version lifecycle: `draft` and `published`.
- [ ] Add Zod schemas for Firestore write boundaries.
- [ ] Add schema version field for future migrations.

### Firestore Repositories

- [ ] Create parser-preset repository.
- [ ] Create parser-version repository.
- [ ] Create example-case repository.
- [ ] Derive `userId` from Firebase Auth.
- [ ] Add `serverTimestamp()` for create and update timestamps.
- [ ] Prevent updates to published parser versions.
- [ ] Add query-key factory entries.
- [ ] Add TanStack Query list, detail, create, update, publish, and delete hooks.
- [ ] Invalidate relevant caches after mutations.

### Firestore Security Rules

- [ ] Extend Firestore Rules for parser presets.
- [ ] Extend Firestore Rules for nested versions.
- [ ] Extend Firestore Rules for nested example cases.
- [ ] Deny guest access.
- [ ] Deny cross-user access.
- [ ] Prevent ownership reassignment.
- [ ] Prevent mutation of published versions where rules can enforce it.
- [ ] Add automated Firestore Rules tests against the emulator.

### Backward Compatibility

- [ ] Keep the existing H1 parser available as a built-in preset.
- [ ] Preserve existing `/parsing/new` journey.
- [ ] Document how built-in parsers differ from user-created presets.

## Exit Criteria

- [ ] User can create, rename, list, open, and delete owned parser presets.
- [ ] User can create editable draft parser versions.
- [ ] User can publish immutable versions.
- [ ] User can save example cases.
- [ ] Guest and cross-user access are denied by automated Rules tests.
- [ ] Existing H1 parsing still works.

---

# Phase 10 — Configurable Transformation Pipeline Engine MVP

## Goal

Implement a deterministic browser-side execution engine for ordered transformation steps, preview, trace, validation, flattening, grouping, aggregation, and reusable output configuration.

## Initial Step Primitives

Implement the smallest useful ordered-step vocabulary:

```text
SPLIT_ONCE
SPLIT
MATCH_ALL
REPLACE_ALL
TRIM
FILTER_EMPTY
TO_NUMBER
DEFAULT_VALUE
VALIDATE_REGEX
FLATTEN_ITEMS
GROUP_BY
SUM
SORT
```

## Checklist

### Contracts

- [ ] Define pipeline configuration schema.
- [ ] Define execution context.
- [ ] Define step input and output contracts.
- [ ] Define normalized step error contract.
- [ ] Define step trace metadata.
- [ ] Define pipeline preview result.
- [ ] Define aggregated output result.
- [ ] Define output-table configuration.
- [ ] Define example-case validation result.
- [ ] Define pipeline adapter boundary so future parsers can plug in without rewriting UI actions.

### Step Registry and Execution

- [ ] Create transformation-step registry.
- [ ] Implement `SPLIT_ONCE`.
- [ ] Implement `SPLIT`.
- [ ] Implement `MATCH_ALL`.
- [ ] Implement `REPLACE_ALL`.
- [ ] Implement `TRIM`.
- [ ] Implement `FILTER_EMPTY`.
- [ ] Implement `TO_NUMBER`.
- [ ] Implement `DEFAULT_VALUE`.
- [ ] Implement `VALIDATE_REGEX`.
- [ ] Implement `FLATTEN_ITEMS`.
- [ ] Implement `GROUP_BY`.
- [ ] Implement `SUM`.
- [ ] Implement `SORT`.
- [ ] Execute ordered steps deterministically.
- [ ] Return per-step trace.
- [ ] Normalize user-facing errors.
- [ ] Preserve exact-string values where configured, including leading zeros.
- [ ] Support quantity aggregation such as `30x3` plus `30x4` resulting in total `7`.

### Regex Safety

- [ ] Add maximum Regex-pattern length.
- [ ] Add maximum input length.
- [ ] Add maximum match count.
- [ ] Reject unsupported or unsafe patterns before execution.
- [ ] Define an execution timeout or isolation strategy for Regex-backed steps.
- [ ] Add ReDoS-oriented unit tests.
- [ ] Add catastrophic-backtracking test cases.
- [ ] Document browser-execution limitations.

### Tests

- [ ] Add one focused unit-test file per primitive where practical.
- [ ] Add ordered-pipeline integration tests.
- [ ] Add example-case validation tests.
- [ ] Add trace tests.
- [ ] Add aggregation tests.
- [ ] Add regression tests for existing H1 behavior.

## Required Aggregation Test

Input:

```text
H1=30x3
30x4
```

Expected aggregated row:

```text
30 | 7
```

## Exit Criteria

- [ ] Ordered pipeline executes predictably in the browser.
- [ ] Preview returns Table, JSON, Trace, warnings, and validation information.
- [ ] Duplicate values can be flattened, grouped, and summed.
- [ ] Leading zeros remain preserved when configured.
- [ ] Unsafe Regex patterns are blocked or constrained.
- [ ] Existing H1 regression tests still pass.

---

# Phase 11 — Parser Builder UI, Preview, Publish, and Complex Execution

## Goal

Create the user-facing workflow for building, validating, publishing, and executing more complex parser pipelines.

## Routes

Add or adapt routes equivalent to:

```text
/parsers
/parsers/new
/parsers/:parserPresetId
/parsers/:parserPresetId/versions/:parserVersionId
/parsers/:parserPresetId/versions/:parserVersionId/examples
/parsers/:parserPresetId/versions/:parserVersionId/preview
/parsing/new
/history
/history/:parsingId
```

## Checklist

### Parser Preset Screens

- [ ] Create parser-preset list page.
- [ ] Create empty, loading, and error states.
- [ ] Create new-parser flow.
- [ ] Create parser-detail page.
- [ ] Display draft and published versions.
- [ ] Add clone-from-published-version action.
- [ ] Add delete confirmation where allowed.

### Pipeline Builder

- [ ] Create ordered step editor.
- [ ] Add step-type selector.
- [ ] Add primitive-specific configuration forms.
- [ ] Add move-up and move-down controls.
- [ ] Add step enable or disable control.
- [ ] Add remove-step confirmation.
- [ ] Validate step configuration inline.
- [ ] Save draft configuration to Firestore.
- [ ] Keep builder UI responsive.
- [ ] Defer drag-and-drop graph editing.

### Preview and Examples

- [ ] Add sample-input editor.
- [ ] Add Run Preview action.
- [ ] Add Table tab.
- [ ] Add JSON tab.
- [ ] Add Trace tab.
- [ ] Add Validation tab.
- [ ] Add warnings and normalized error display.
- [ ] Add example-case CRUD.
- [ ] Add expected-output comparison.
- [ ] Prevent publish when required validation fails.
- [ ] Add explicit publish confirmation.

### Published Execution

- [ ] Allow `/parsing/new` to select a built-in or published parser version.
- [ ] Execute selected published version locally.
- [ ] Store selected `parserPresetId` and `parserVersionId` with saved history snapshots.
- [ ] Store raw groups, aggregated rows, JSON output, warnings, and trace.
- [ ] Preserve existing history list and detail behavior.
- [ ] Display parser-version metadata in saved parsing detail.
- [ ] Add focused unit tests.
- [ ] Add Playwright E2E for create preset -> preview -> publish -> execute -> save -> detail.

## Exit Criteria

- [ ] User can create a parser preset.
- [ ] User can add ordered transformation steps.
- [ ] User can run sample preview and inspect Table, JSON, Trace, and Validation tabs.
- [ ] User can maintain example cases.
- [ ] User can publish an immutable version.
- [ ] User can execute a published version from `/parsing/new`.
- [ ] Saved history records identify the parser version that produced the result.
- [ ] Complex parser E2E flow passes against Firebase Emulator Suite.

---

# Phase 12 — Production Auth Hardening and Firebase Hosting Pilot Deployment

## Goal

Prepare the application for pilot users by enabling production-oriented Firebase Auth flows, testing Hosting locally, and deploying the Vite SPA to Firebase Hosting.

## Checklist

### Forgot Password

- [ ] Add `/forgot-password`.
- [ ] Add forgot-password form.
- [ ] Use Firebase Auth `sendPasswordResetEmail`.
- [ ] Show a safe generic success state that does not reveal whether an email exists.
- [ ] Add friendly error mapping.
- [ ] Add unit tests.
- [ ] Add emulator browser verification.

### Email Verification

- [ ] Send email verification after registration using Firebase Auth.
- [ ] Add resend-verification action.
- [ ] Add verification-pending UI.
- [ ] Refresh or reload the authenticated Firebase user after verification.
- [ ] Decide and document which app actions require verified email.
- [ ] Require verified email before saving Firestore history and before creating or publishing parser presets, unless an explicit product decision states otherwise.
- [ ] Add friendly error states.
- [ ] Add unit tests.
- [ ] Add emulator browser verification.

### README Production Firebase Instructions

Document the manual Firebase Console steps clearly:

```text
Authentication
-> Sign-in method
-> Enable Email/Password

Authentication
-> Templates
-> Review Password reset email template
-> Review Email address verification template

Authentication
-> Settings
-> Authorized domains
-> Add the Firebase Hosting domain and any custom domain

Firestore Database
-> Rules
-> Publish the reviewed firestore.rules

Hosting
-> Deploy the built Vite SPA
```

Also document:

- `.env.local` production values must never be committed;
- `.env.emulator` remains local-only;
- emulator testing must not touch production resources;
- email templates should be reviewed before pilot use;
- Firebase Hosting SPA rewrites are required for React Router deep links;
- custom-domain setup is optional for the first pilot.

### Hosting Emulator Verification

- [ ] Run production build.
- [ ] Serve the build through Hosting Emulator on `127.0.0.1:5000`.
- [ ] Verify `/login`.
- [ ] Verify `/register`.
- [ ] Verify `/forgot-password`.
- [ ] Verify `/dashboard`.
- [ ] Verify `/parsing/new`.
- [ ] Verify `/parsers`.
- [ ] Verify `/history`.
- [ ] Verify deep-link reload on protected routes.
- [ ] Confirm Vite development remains separate on `127.0.0.1:5173`.

### Firebase Hosting Pilot Deployment

- [ ] Review Firebase CLI project target before deployment.
- [ ] Build the app.
- [ ] Deploy Hosting only.
- [ ] Publish reviewed Firestore Rules.
- [ ] Verify the deployed Hosting URL.
- [ ] Verify login, registration, reset-password request, verification flow, parser execution, save, history, and detail.
- [ ] Verify browser console has no unexpected production errors.
- [ ] Record pilot deployment steps in `README.md`.
- [ ] Keep automated deployment deferred unless explicitly approved.

## Recommended Deployment Command

```bash
npm run firebase:deploy:hosting
```

Equivalent command:

```bash
npm run build
firebase deploy --only hosting
```

## Exit Criteria

- [ ] Forgot-password flow works.
- [ ] Email-verification flow works.
- [ ] Restricted actions reject unverified accounts according to documented policy.
- [ ] Hosting Emulator accurately serves the production build locally.
- [ ] Pilot Firebase Hosting deployment succeeds.
- [ ] React Router deep links work after deployment.
- [ ] README includes production Firebase configuration and pilot deployment instructions.
- [ ] Existing parser and history flows remain stable.

---

# Verification Checklist Template

Use this after each task group and phase:

```md
## Verification

- `npm run format`: passed | failed | skipped
- `npm run lint`: passed | failed | skipped
- `npm run typecheck`: passed | failed | skipped
- `npm run test`: passed | failed | skipped
- `npm run build`: passed | failed | skipped
- `npm run test:e2e`: passed | failed | skipped
- Firebase Auth Emulator verification: passed | blocked | failed
- Firestore Emulator verification: passed | blocked | failed
- Hosting Emulator verification: passed | blocked | failed
- production Firebase verification: passed | blocked | failed
```

---

# Release Readiness Lock

Version `1.0.1` continuation scope is complete only when:

- [ ] Old roadmap and Markdown logs are archived.
- [ ] Firebase Hosting Emulator is configured.
- [ ] Existing MVP browser flow passes.
- [ ] Existing protected Playwright flow passes.
- [ ] Parser presets are persisted and user-isolated.
- [ ] Draft and published parser versions work.
- [ ] Published versions are immutable.
- [ ] Ordered transformation pipeline works.
- [ ] Regex safety tests pass.
- [ ] Complex parser builder preview works.
- [ ] Example-case validation works.
- [ ] Published parser execution saves parser-version metadata.
- [ ] Forgot-password flow works.
- [ ] Email verification works.
- [ ] Firebase Hosting pilot deployment succeeds.
- [ ] Firestore Rules tests pass.
- [ ] Lint, typecheck, tests, build, and E2E pass.

---

# Deferred Backlog After Phase 12

Evaluate only after the pilot demonstrates real demand:

- [ ] CSV export.
- [ ] XLSX export.
- [ ] Printable reports.
- [ ] Advanced reusable parser templates.
- [ ] File upload.
- [ ] Batch processing.
- [ ] AI-assisted pipeline generation.
- [ ] AI structured parsing.
- [ ] Google Login.
- [ ] Team collaboration.
- [ ] Role-based access.
- [ ] Firestore persistent offline cache.
- [ ] Custom backend evaluation.
- [ ] Worker or Web Worker execution for heavy parsing.
- [ ] Cloud Functions evaluation.
- [ ] Usage analytics.
- [ ] Audit logs beyond saved parser trace.
- [ ] Automated Firebase Hosting deployment.
