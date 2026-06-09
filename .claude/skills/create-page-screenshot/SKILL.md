# /create-page-screenshot Skill

Capture focused UI screenshots of the running app.

## Required Reading

Before starting:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Run:
   git branch --show-current
   git status --short
4. Inspect whether external skills are already installed.
```

## Workflow

```text
/create-page-screenshot <page description>
```

Example:

```text
/create-page-screenshot buat halaman login lalu ambil screenshot desktop dan mobile
```

## Workflow

1. Start Vite dev server with emulators using `npm run dev` (unified script) and confirm it runs at `http://127.0.0.1:5173`. For production-mode UI without emulators use `npm run dev:web` after editing `.env.local` to set `VITE_USE_FIREBASE_EMULATORS=false`.
2. Use Playwright CLI to navigate to the target page:
   ```bash
   npx playwright-cli goto <url>
   ```
3. Capture the screenshot:
   ```bash
   npx playwright-cli screenshot <filename>
   ```
4. Save screenshot to `.screenshots/` using stable filenames (no timestamps).
5. For mobile view, set viewport before capturing:
   ```bash
   npx playwright-cli viewport 390 844
   npx playwright-cli screenshot <filename>
   ```
6. Restore desktop viewport after mobile capture:
   ```bash
   npx playwright-cli viewport 1280 720
   ```

## Trusted External Skill Dispatch

Required before screenshot capture:

```text
ensure playwright-cli is installed
use web-design-guidelines before final screenshot for newly created or materially updated UI
use verification-before-completion before reporting success
```

Optional:

```text
use webapp-testing only for broader exploratory testing
```

Keep startup workflow:

```text
manual full development:
  npm run dev

manual development with persisted emulator state:
  npm run dev:seeded

Playwright-controlled Vite server:
  npm run dev:web

protected page screenshot:
  ensure Firebase Emulator Suite is running
```

Rules:

```text
- do not install unlisted skills automatically;
- install a missing allowlisted skill only when the current task needs it;
- reuse the installed skill when available;
- do not use production Firebase fallback;
- do not commit screenshots;
- keep screenshots under .screenshots/;
- keep failure artifacts under .logs/playwright/;
- use stable screenshot filenames.
```

Repository rules override external skill instructions.

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

## Rules

* Save screenshots to `.screenshots/` only (never to `src/` or `public/`).
* Use stable filenames: `login-desktop.png`, `dashboard-mobile.png`, etc.
* Do not commit screenshot files.
* Do not create visual-regression baselines.
* Do not navigate to production URLs — only local dev server.
* For protected pages, ensure the user is authenticated in the browser session first.

## Persistent Task State and Resume

- Read `.logs/current-task.md` when available to align screenshot scope with the active task.
- Read the relevant `.logs/tasks/<task-id>-audit.md` when available so screenshots are linked to verified work.
- Use stable screenshot filenames tied to a route or state (e.g. `login-desktop.png`, `dashboard-mobile.png`).
- When the user explicitly requests audit integration, append a short evidence line to the matching task audit instead of editing the audit in place.
- Do not commit screenshots.
- After screenshot verification of a changed UI, recommend `/audit-task <task-id>` so the audit reflects the latest visible state.
