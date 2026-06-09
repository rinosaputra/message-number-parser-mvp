# /create-page-screenshot Skill

Capture focused UI screenshots of the running app.

## Usage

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

## Rules

* Save screenshots to `.screenshots/` only (never to `src/` or `public/`).
* Use stable filenames: `login-desktop.png`, `dashboard-mobile.png`, etc.
* Do not commit screenshot files.
* Do not create visual-regression baselines.
* Do not navigate to production URLs — only local dev server.
* For protected pages, ensure the user is authenticated in the browser session first.
