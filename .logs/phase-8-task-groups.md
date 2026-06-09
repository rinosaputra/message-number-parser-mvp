---
name: phase-8-task-groups
description: "Task-group plan for Phase 8: Release Reset, Archive Migration, and Hosting Emulator Baseline"
metadata:
  type: planning
  phase: 8
---

# Phase 8 Task Groups

## Phase Goal

Start the v1.0.1 continuation cleanly, archive the completed MVP planning history, close the original browser-verification gap, and configure Firebase Hosting locally without disrupting the existing Vite development workflow.

## Source Checklist Traceability

| ROADMAP.md requirement                                                                        | Task group                             | Verification                                        |
| --------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------- |
| Update root `package.json` version to `1.0.1`                                                 | G1 - Version bump & archive migration  | `grep version package.json` → `1.0.1`               |
| Create `.archive/0/`                                                                          | G1 - Version bump & archive migration  | `ls .archive/0/` exists                             |
| Move the previous root `ROADMAP.md` to `.archive/0/ROADMAP.md`                                | G1 - Version bump & archive migration  | `.archive/0/ROADMAP.md` exists, root replaced       |
| Move every Markdown file under `.logs/` recursively into `.archive/0/.logs/`, preserving path | G1 - Version bump & archive migration  | `.archive/0/.logs/` mirrors `.logs/` Markdown files |
| Do not move `.logs/*.json`                                                                    | G1 - Version bump & archive migration  | `.logs/` JSON files stay in place                   |
| Keep `.logs/` available for next phase                                                        | G1 - Version bump & archive migration  | `.logs/` directory preserved                        |
| Add the new root `ROADMAP.md`                                                                 | G1 - Version bump & archive migration  | Root `ROADMAP.md` present with Phase 8 content      |
| Update `AGENTS.md`, `CLAUDE.md`, `README.md` for archive pointer                              | G1 - Version bump & archive migration  | All three docs mention archive                      |
| Confirm archived Markdown records remain readable                                             | G1 - Version bump & archive migration  | `.archive/0/ROADMAP.md` readable                    |
| Review official Firebase Hosting documentation                                                | G2 - Hosting emulator baseline         | N/A (research step)                                 |
| Add Firebase Hosting configuration to `firebase.json`                                         | G2 - Hosting emulator baseline         | `firebase.json` hosting block present               |
| Configure static output directory as `dist`                                                   | G2 - Hosting emulator baseline         | `"public": "dist"` in `firebase.json`               |
| Add SPA rewrite from `**` to `/index.html`                                                    | G2 - Hosting emulator baseline         | SPA rewrite present in `firebase.json`              |
| Configure Hosting Emulator on `127.0.0.1:5000`                                                | G2 - Hosting emulator baseline         | `emulators.hosting.port: 5000`                      |
| Preserve Auth Emulator on `127.0.0.1:9099`                                                    | G2 - Hosting emulator baseline         | `emulators.auth.port: 9099` preserved               |
| Preserve Firestore Emulator on `127.0.0.1:8080`                                               | G2 - Hosting emulator baseline         | `emulators.firestore.port: 8080` preserved          |
| Preserve Emulator Suite UI on `127.0.0.1:4000`                                                | G2 - Hosting emulator baseline         | `emulators.ui.port: 4000` preserved                 |
| Preserve Vite HMR on `127.0.0.1:5173`                                                         | G2 - Hosting emulator baseline         | `npm run dev` still uses `vite` command             |
| Add `firebase:hosting:emulator` script                                                        | G2 - Hosting emulator baseline         | `package.json` scripts include new script           |
| Add `firebase:deploy:hosting` script                                                          | G2 - Hosting emulator baseline         | `package.json` scripts include deploy script        |
| Document Vite vs Hosting Emulator in `README.md`                                              | G2 - Hosting emulator baseline         | `README.md` has hosting section                     |
| Run complete MVP journey in browser                                                           | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify register, login, logout, remember-me                                                   | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify default H1 sample parsing                                                              | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify Table, Raw Groups, JSON, Trace tabs                                                    | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify UID-scoped IndexedDB draft restore after refresh                                       | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify explicit local-draft clearing                                                          | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify Firestore save, history list, detail, delete                                           | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify responsive behavior on desktop and mobile                                              | G3 - Original MVP closure verification | Manual browser pass                                 |
| Verify no raw stack trace in user-facing UI                                                   | G3 - Original MVP closure verification | Manual browser pass                                 |
| Capture stable local screenshots under `.screenshots/`                                        | G3 - Original MVP closure verification | Screenshots in `.screenshots/`                      |
| Add or update protected Playwright smoke coverage against Firebase Emulator Suite             | G4 - E2E smoke coverage                | Playwright tests run against emulators              |

All Phase 8 checklist items and exit criteria are accounted for above.

## Relevant Trusted Skills

| Task Group                             | Required Skill | Install If Missing? | Reason                                              |
| -------------------------------------- | -------------- | ------------------- | --------------------------------------------------- |
| G1 - Version bump & archive migration  | none           | No                  | File moves and text edits only                      |
| G2 - Hosting emulator baseline         | none           | No                  | Config edits + npm scripts only                     |
| G3 - Original MVP closure verification | verify         | If available        | Manual browser verification of MVP flows            |
| G4 - E2E smoke coverage                | playwright-cli | If missing          | Playwright test authoring and emulator verification |

## Current Repository State

- Branch: `dev`
- Latest commit: `f5f3f33 docs: insert Phase 11.5, Phase 11.6 and sync agent docs`
- Working tree: clean (except untracked `.logs/phase-8-audit.md`)
- Package version: `1.0.1`
- `firebase.json`: hosting block present, SPA rewrite configured, emulator blocks present
- `.archive/0/`: contains `ROADMAP.md` (archive migration already performed in Phase 8)
- `.logs/`: contains `phase-8-audit.md` and other audit logs
- `.screenshots/`: contains 12 stable screenshots from the MVP closure verification
- All static checks (format, lint, typecheck, test, build) pass
- Hosting Emulator verified: all routes return `200 OK` with `index.html`

## Task Groups

### Group 1 - Merge archive and .logs cleanup from Phase 8

#### Purpose

Confirm that Phase 8's archive migration (moving `.archive/0/` content and `.logs/` Markdown files) is committed and that the working tree reflects the intended final state. This group audits the archive migration and cleans up any stray `.logs/` Markdown files that should have been archived but remain in place.

#### Depends On

None — this is a read-only audit group.

#### Files Likely Touched

- None (read-only audit)
- `.archive/0/` directory contents

#### Checklist

- [ ] Confirm `.archive/0/ROADMAP.md` exists and is readable
- [ ] Verify no Markdown files from the original MVP phases remain unarchived
- [ ] Verify no `.json` files were moved from `.logs/`
- [ ] Confirm root `package.json` version is `1.0.1`
- [ ] Confirm root `ROADMAP.md` declares v1.0.1 baseline
- [ ] Confirm `AGENTS.md` references the archive at `.archive/0/`
- [ ] Confirm `CLAUDE.md` references the archive at `.archive/0/`
- [ ] Confirm `README.md` references the archive at `.archive/0/`

#### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed

#### Exit Criteria

- [ ] Archive is intact and all Markdown logs from the original MVP are under `.archive/0/`
- [ ] No untracked files are stray `.logs/` artifacts
- [ ] All references to the archive are consistent across `AGENTS.md`, `CLAUDE.md`, `README.md`

#### Suggested Commit

`chore(phase-8): verify archive migration and clean up stray logs`

---

### Group 2 - Hosting emulator baseline verification

#### Purpose

Verify that the Hosting Emulator baseline (already configured in Phase 8) is fully operational. This group runs the full static + runtime verification suite for the Hosting Emulator and confirms all routes serve the SPA shell.

#### Depends On

Group 1 (ensure clean tree before runtime verification).

#### Files Likely Touched

- None (read-only runtime verification)
- `firebase.json` (review only)
- `package.json` scripts (review only)

#### Checklist

- [ ] Confirm `firebase.json` has correct hosting block (`public: "dist"`, SPA rewrite, emulator ports)
- [ ] Confirm `package.json` has `firebase:hosting:emulator` script
- [ ] Confirm `package.json` has `firebase:deploy:hosting` script
- [ ] Confirm `npm run dev` still works on port `5173`
- [ ] Run `npm run firebase:hosting:emulator` and verify SPA rewrite on port `5000`
- [ ] Curl `/`, `/login`, `/register`, `/dashboard`, `/parsing/new`, `/history`, `/history/anything`
- [ ] Confirm Emulator Suite UI at `127.0.0.1:4000` lists Authentication, Firestore, Hosting

#### Verification

- [ ] `npm run build`: passed
- [ ] Hosting Emulator routes curl: all `HTTP/1.1 200 OK` with `index.html`
- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed

#### Exit Criteria

- [ ] Hosting Emulator serves built SPA on port `5000`
- [ ] Direct navigation to protected React Router routes does not return a Hosting 404
- [ ] Vite HMR development still works on port `5173`

#### Suggested Commit

`chore(phase-8): verify hosting emulator baseline and SPA rewrite`

---

### Group 3 - Original MVP closure verification

#### Purpose

Run the complete existing MVP journey in the browser to confirm Phase 7's work is intact and regression-free. This is a manual browser-verification group. Screenshot capture is included.

#### Depends On

Group 2 (verify Hosting Emulator is ready before browser verification).

#### Files Likely Touched

- `.screenshots/` (new screenshots)

#### Checklist

- [ ] Start Firebase Emulator Suite (`npm run firebase:emulators`)
- [ ] Start Vite dev server (`npm run dev`)
- [ ] Verify register (new account)
- [ ] Verify login (email/password)
- [ ] Verify logout (signOut + redirect to /login)
- [ ] Verify remember-me (localStorage persistence survives page reload)
- [ ] Verify session persistence (browserSessionPersistence when unchecked)
- [ ] Navigate to /dashboard
- [ ] Open /parsing/new and paste the default H1 sample
- [ ] Run Parser and verify default H1 summary output
- [ ] Verify Table, Raw Groups, JSON, and Trace tabs
- [ ] Save result to Firestore (Firestore Emulator)
- [ ] Verify Firestore save (parsingRecords written to emulator)
- [ ] Navigate to /history and verify saved record appears
- [ ] Open history detail page
- [ ] Delete the parsed record and verify redirect
- [ ] Verify IndexedDB draft restore after page refresh (paste message, close, re-open)
- [ ] Verify Clear Local Draft button
- [ ] Verify draft indicator text: "Draft saved locally on this browser"
- [ ] Test responsive layout on mobile viewport
- [ ] Verify no raw stack trace appears in user-facing UI (trigger a parse error and inspect)
- [ ] Capture stable screenshots under `.screenshots/`

#### Verification

- [ ] All manual browser steps pass without error
- [ ] Screenshots captured under `.screenshots/`

#### Exit Criteria

- [ ] Complete MVP journey passes end-to-end in browser
- [ ] Register, login, logout, remember-me verified
- [ ] Default H1 sample parsing correct
- [ ] All parser-result tabs verified
- [ ] Firestore save/history/detail/delete flows verified
- [ ] IndexedDB draft restore and clear verified
- [ ] Responsive behavior verified
- [ ] No raw stack traces in UI

#### Suggested Commit

`test(e2e): verify complete MVP closure journey in browser`

---

### Group 4 - Playwright E2E smoke coverage

#### Purpose

Add or update protected Playwright smoke tests that run against the Firebase Emulator Suite. This ensures the MVP flows can be re-verified automatically.

#### Depends On

Group 3 (understand which flows to cover; emulator setup must be operational).

#### Files Likely Touched

- `tests/e2e/` (new or updated spec files)

#### Checklist

- [ ] Install Playwright browser if not installed (`npm exec playwright install chromium`)
- [ ] Review existing `tests/e2e/public-home.spec.ts`
- [ ] Add E2E test for register + login flow against Auth Emulator
- [ ] Add E2E test for protected route redirect when unauthenticated (`/dashboard` → `/login`)
- [ ] Add E2E test for authenticated protected route (`/dashboard` accessible when logged in)
- [ ] Add E2E test for parser input + run on `/parsing/new`
- [ ] Add E2E test for Firestore save + history list flow
- [ ] Add E2E test for logout flow
- [ ] Run Playwright against Firebase Emulator Suite
- [ ] Store reports and artifacts under `.logs/playwright/`

#### Verification

- [ ] `npm exec playwright test` passes all new + existing tests
- [ ] Tests run against Firebase Auth + Firestore + Hosting Emulators
- [ ] Reports saved under `.logs/playwright/`

#### Exit Criteria

- [ ] Protected Playwright smoke coverage added against Firebase Emulator Suite
- [ ] All E2E tests pass
- [ ] Reports stored under `.logs/playwright/`

#### Suggested Commit

`test(e2e): add protected Playwright smoke tests for MVP flows`

---

## Release Readiness Lock (Phase 8)

After all groups complete:

- [ ] Root package version is `1.0.1`
- [ ] Historical roadmap and Markdown logs are archived under `.archive/0/`
- [ ] New root roadmap is active
- [ ] Existing MVP client demo journey passes end-to-end
- [ ] Vite development still works on port `5173`
- [ ] Hosting Emulator serves the built SPA on port `5000`
- [ ] Direct navigation to protected React Router routes does not return a Hosting 404
- [ ] Documentation is synchronized

Note: The Release Readiness Lock at the bottom of `ROADMAP.md` covers the full v1.0.1 baseline across all phases. Phase 8-specific lock items are listed above.

---

## Parallelization Notes

### Safe parallel read-only work

- Audit of `.archive/0/` contents (G1 read-only)
- Static checks (`format:check`, `lint`, `typecheck`) across groups
- Hosting Emulator route curling after G2 build

### Must remain sequential

- Archive migration cleanup (G1 must confirm tree state before runtime verification)
- Hosting Emulator startup (G2) must finish before browser verification (G3)
- Browser verification (G3) must pass before E2E test authoring (G4) to understand which flows need coverage
- Playwright tests (G4) require the emulator to be running (same as G3)

### Recommended Starting Group

**Group 1 — Merge archive and .logs cleanup from Phase 8**

This is a read-only audit that confirms the archive migration is intact. It has no dependencies and is the safest first step.
