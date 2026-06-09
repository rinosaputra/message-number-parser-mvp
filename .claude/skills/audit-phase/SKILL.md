# Skill: audit-phase

## Command

```text
/audit-phase <phase-number>
```

Examples:

```text
/audit-phase 0
/audit-phase 3
/audit-phase 6
```

## Purpose

Audit one roadmap phase of the standalone **Message Number Parser MVP** repository.

This skill verifies whether the phase is truly implemented and verified. Do not trust roadmap checkboxes blindly. Inspect the repository, package manifest, routes, source files, tests, Firestore rules, and verification results.

This skill is read-only unless the user explicitly asks to repair findings or update roadmap status.

---

## Project Baseline

Expected stack:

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
ESLint
Prettier
```

Do not audit for:

```text
Next.js
Prisma
SQL migrations
Better Auth
tenant organizations
ledger credits
backend APIs
workers
OpenSpec
```

Those are outside this repository unless explicitly added later.

---

## Required Reading

Before auditing:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read README.md if it exists.
5. Read every custom SKILL.md under:
   .claude/skills/
6. Read .logs/phase-<phase-number>-task-groups.md if it exists.
7. Read .logs/phase-<phase-number>-audit.md if it exists.
8. Run:
   git branch --show-current
   git status --short
   git log -1 --oneline
9. Inspect whether external skills are already installed.
```

Then identify the requested phase in `ROADMAP.md`.

---

## Output File Rule

Always write the generated audit to:

```text
.logs/phase-<phase-number>-audit.md
```

If a previous audit already exists, read it first, preserve still-valid findings, remove stale repository-state claims, and overwrite only after review. This skill is read-only for application source code unless the user explicitly asks for repairs.

---

## Audit Method

### Trusted External Skill Dispatch

Use scope-specific trusted skills when they match the audited phase:

```text
all completed phases
-> verification-before-completion

Firebase setup phase
-> firebase-basics

Firebase emulator phase
-> firebase-local-env-setup

authentication phase
-> firebase-auth-basics

Firestore persistence phase
-> firebase-firestore-standard

Firestore rules phase
-> firestore-security-rules-auditor

UI phase
-> web-design-guidelines

Playwright or screenshot phase
-> playwright-cli
```

Do not install any skill automatically during a read-only audit unless the user explicitly requests a complete tool-assisted audit.

If a required skill is missing:

```text
report the missing allowlisted skill
-> provide install command
-> continue with best-effort repository audit
```

Repository rules override external skill instructions.

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

For every checklist item in the requested phase:

1. Locate the expected file, package, route, function, test, or documentation.
2. Read the relevant implementation.
3. Confirm behavior matches the checklist.
4. Check whether verification evidence exists.
5. Mark the item as:
   - `verified`
   - `partially implemented`
   - `missing`
   - `blocked`
   - `not applicable`
6. Note exact file paths.
7. Note risks and inconsistencies.
8. Do not mutate files.

When checking dependency installation, inspect:

```text
package.json
package-lock.json
```

When checking routes, inspect React Router configuration and route guards.

When checking Firebase, inspect:

```text
.env.example
firestore.rules
src/lib/firebase/*
```

When checking TanStack Query and Zustand boundaries, confirm:

```text
- Firestore server state is not duplicated into Zustand.
- TanStack Query keys include Firebase UID when appropriate.
- queryClient.clear() runs on logout.
- parser drafts are persisted to IndexedDB.
- lightweight UI preferences use localStorage only.
- no auth tokens are manually written to localStorage, sessionStorage, IndexedDB, Zustand, or cookies.
```

When checking the authentication phase, confirm:

```text
- one app-level Firebase Auth subscription (single onAuthStateChanged listener);
- no repeated listener per protected or public-only route;
- protected route redirects guests to /login;
- public-only route redirects authenticated users to /dashboard;
- Remember me checkbox is present and wired to setPersistence;
- setPersistence is called BEFORE signInWithEmailAndPassword;
- browserLocalPersistence is used when Remember me is checked;
- browserSessionPersistence is used when Remember me is unchecked;
- friendly auth error mapping is in place with focused tests;
- signOut is invoked from the logout flow;
- queryClient.clear() runs after a successful signOut;
- no Firebase auth token, refresh token, or Firebase user object is manually persisted to localStorage, sessionStorage, IndexedDB, Zustand, or cookies;
- the in-memory parser-draft cleanup is either wired to signOut OR explicitly recorded as a deferred integration requirement for the parser-draft-store phase;
- auth flows are verified against the Firebase Auth Emulator.
```

When checking parser behavior, confirm tests include:

```text
full H1 sample
basic aggregation
multiple groups in one row
* separator
leading-zero preservation
repeated-separator normalization
missing =
alphabetic rejection
trailing punctuation
07 and 7 exact-string separation
```

---

## Verification Commands

Run the smallest relevant commands.

Preferred order:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

If one command is expensive and the phase is narrow, run focused checks first.

If Firebase credentials are missing:

```text
- still run lint, typecheck, test, and build;
- report Firebase manual verification as blocked;
- do not invent credentials;
- do not create a Firebase project automatically.
```

Do not start a dev server unless runtime verification is required.

Never run:

```text
taskkill /f /im node.exe
```

Stop only verified Node.js PIDs created by the active task.

---

## Output Format

Use:

```md
# Phase <number> Audit

## Summary

- Phase:
- Status:
- Branch:
- Latest commit:
- Working tree:

## External Skill Coverage

| Domain | Relevant Skill | Installed | Used | Notes |
|---|---|---:|---:|---|

## Checklist Review

| Item | Status | Evidence | Notes |
|---|---|---|---|

## Verification

- `npm run lint`: passed | failed | skipped
- `npm run typecheck`: passed | failed | skipped
- `npm run test`: passed | failed | skipped
- `npm run build`: passed | failed | skipped
- Firebase manual verification: passed | blocked | skipped

## Findings

### Critical
- ...

### Important
- ...

### Minor
- ...

## Recommended Next Action

- Exactly one smallest next repair or implementation task.
```

Do not modify source files during `/audit-phase` unless the user explicitly requests a fix.
