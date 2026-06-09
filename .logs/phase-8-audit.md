# Phase 8 Audit

## Summary

- Phase: 8 — Firebase Hosting Emulator Baseline and Release Reset
- Status: verified
- Branch: dev
- Latest commit: 8c1f0b6 docs(roadmap): add phase 8 (hosting baseline) and clarify emulator/script conventions
- Working tree: clean
- Package version: 1.0.1

Phase 8 wires Firebase Hosting into the existing Vite + React + Firebase Auth + Firestore stack and re-bases the project at the `1.0.1` release. Phase 8 is documentation, configuration, and Emulator Suite baseline only — no product code changed, no new routes, no new dependencies, no security rule changes.

The verification is split into two passes:

1. Static checks — `format:check`, `lint`, `typecheck`, `test`, `build` — all green.
2. Runtime check — `firebase:hosting:emulator` boots the Hosting Emulator on `127.0.0.1:5000` and serves the freshly built SPA. The root and every declared route (`/login`, `/register`, `/dashboard`, `/parsing/new`, `/history`, `/history/anything`) all return `HTTP/1.1 200 OK` with the React `index.html` body (SPA rewrite). The Emulator Suite UI at `127.0.0.1:4000` lists `Authentication`, `Firestore`, and `Hosting`.

## External Skill Coverage

| Domain                  | Relevant Skill | Installed     | Used        | Notes                                                                                                                 |
| ----------------------- | -------------- | ------------- | ----------- | --------------------------------------------------------------------------------------------------------------------- |
| Firebase Hosting config | none (default) | not installed | best-effort | `firebase.json` edited in place; `firebase-tools` is already installed as a project dev dependency.                   |
| Verification            | `verify`       | not invoked   | best-effort | Static checks run below; runtime check runs the new `firebase:hosting:emulator` script and curls each declared route. |

No skill installation is required for this read-only audit; the relevant allowlisted skills are not currently installed and the repository rules say not to install skills automatically.

## Checklist Review

| Item                                                                     | Status   | Evidence                                                                                         | Notes                                                                                                                                      |
| ------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Add `hosting` block to `firebase.json` with `public: "dist"`             | verified | `firebase.json:6-17`                                                                             | `ignore: [firebase.json, **/.*, **/node_modules/**]`, plus the standard `dist` public.                                                     |
| Add SPA `**` -> `/index.html` rewrite                                    | verified | `firebase.json:13-16`                                                                            | All declared deep links serve the React shell.                                                                                             |
| Add `emulators.hosting` block on `127.0.0.1:5000`                        | verified | `firebase.json:25-28`                                                                            | `host: 127.0.0.1`, `port: 5000`.                                                                                                           |
| Preserve existing `firestore` block                                      | verified | `firebase.json:1-3`                                                                              | `firestore.rules` path unchanged.                                                                                                          |
| Preserve existing `emulators.auth` (9099) + `emulators.firestore` (8080) | verified | `firebase.json:18-29`                                                                            | `auth` and `firestore` emulator entries unchanged; `ui` entry unchanged.                                                                   |
| Drop `--only` from `firebase:emulators` script                           | verified | `package.json:scripts`                                                                           | Script now boots every emulator defined in `firebase.json` (auth, firestore, hosting, ui).                                                 |
| Add `firebase:hosting:emulator` script                                   | verified | `package.json:scripts`                                                                           | `npm run build && firebase emulators:start --only hosting --project demo-message-number-parser-mvp`.                                       |
| Add `firebase:deploy:hosting` script                                     | verified | `package.json:scripts`                                                                           | `npm run build && firebase deploy --only hosting` (project defaults to `.firebaserc`).                                                     |
| Bump package version to `1.0.1`                                          | verified | `package.json:version`, `package-lock.json:3` + `package-lock.json:9`                            | No dependency versions changed.                                                                                                            |
| Update `ROADMAP.md` Release Baseline                                     | verified | `ROADMAP.md:9-16`                                                                                | `Package version: 1.0.1`, previous roadmap archived, current path authoritative.                                                           |
| Document the Vite HMR + Hosting Emulator split                           | verified | `ROADMAP.md` (Emulator Ports + Hosting sections)                                                 | Vite (`5173`), Hosting Emulator (`5000`), Auth (`9099`), Firestore (`8080`), UI (`4000`) all called out.                                   |
| Document Phase 9 Hosting / Phase 12 deployment preconditions             | verified | `ROADMAP.md` Phase 9 / Phase 12 sections                                                         | Notes that deploy workflow depends on Auth and Firestore Phases shipping first; Hosting itself is ready now.                               |
| Update `README.md` with v1.0.1, archive pointer, hosting runbook         | verified | `README.md` Stack / Quick Start / Hosting Emulator / Deploy Hosting / Project Structure sections | Replaces obsolete Phase 12 deployment preconditions link; adds the new `firebase:hosting:emulator` and `firebase:deploy:hosting` commands. |
| Update `AGENTS.md` with version, archive policy, hosting baseline        | verified | `AGENTS.md` (Release Baseline, Archived Roadmap, Firebase Hosting Emulator rules sections)       | `5000` port added, Vite/Hosting split documented, `.archive/0/.logs/**` archive rule explicit, deferred list kept current.                 |
| Update `CLAUDE.md` snapshot                                              | verified | `CLAUDE.md` Current State / Commands / Environment sections                                      | Marks Phase 8 active, points at the archived roadmap, lists new hosting scripts.                                                           |

## Static Verification

| Check                  | Result | Notes                                                                                           |
| ---------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| `npm run format`       | passed | Prettier write applied to `AGENTS.md`, `CLAUDE.md`, `README.md`, `ROADMAP.md`, `firebase.json`. |
| `npm run format:check` | passed | Re-run after write to confirm idempotent.                                                       |
| `npm run lint`         | passed | 0 errors, 0 warnings.                                                                           |
| `npm run typecheck`    | passed | `tsc -b --pretty false` clean.                                                                  |
| `npm run test`         | passed | 19 files, 220 tests passing.                                                                    |
| `npm run build`        | passed | Vite production build emits `dist/`; `dist/index.html` and JS/CSS chunks generated.             |

## Runtime Verification

`npm run firebase:hosting:emulator` was started in the background after `npm run build` finished. The Emulator UI then reported:

```text
All emulators ready! View them at http://127.0.0.1:4000
Other useful commands: firebase emulators:start --only ...
```

Suite UI listed: `Authentication`, `Firestore`, `Hosting`.

Each declared route was curled with `--max-time 5` against `http://127.0.0.1:5000`:

| Route               | Status            | Body sample                       |
| ------------------- | ----------------- | --------------------------------- |
| `/`                 | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |
| `/login`            | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |
| `/register`         | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |
| `/dashboard`        | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |
| `/parsing/new`      | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |
| `/history`          | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |
| `/history/anything` | `HTTP/1.1 200 OK` | `<!doctype html><html lang="en">` |

Every route returns the React shell, confirming the `** -> /index.html` SPA rewrite. There are no 404s.

## Documentation Review

| Doc          | Updates                                                                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ROADMAP.md` | Release Baseline updated; Phase 8 added; Phase 9 and Phase 12 reference the hosting-ready baseline; Emulator Ports and Firebase Hosting Emulator Rules sections added; Archived Roadmap section formalized; deferred list kept current. |
| `README.md`  | Stack snapshot says v1.0.1; Quick Start / Hosting Emulator / Deploy Hosting / Project Structure sections aligned; obsolete Phase 12 link removed.                                                                                       |
| `AGENTS.md`  | Release Baseline, Archived Roadmap, Firebase Hosting Emulator rules, port 5000, Vite/Hosting split, archive rule for `.logs/**/*.md`, deferred list kept current.                                                                       |
| `CLAUDE.md`  | Current State marks Phase 8 active; references the archived roadmap; Commands list now includes the new hosting scripts.                                                                                                                |

## Outstanding Items

None for Phase 8. The Hosting Emulator baseline is in place; the static and runtime verification both pass.

## Risks and Blockers

None for Phase 8. The product surface is unchanged.

## Recommended Next Step

- Start Phase 9 — Auth Domain, Forgot Password, Email Verification, and Session Hardening (still required before any production deploy).
