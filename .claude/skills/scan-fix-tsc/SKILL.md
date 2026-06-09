# Skill: scan-fix-tsc

## Command

```text
/scan-fix-tsc
```

Optional:

```text
/scan-fix-tsc <scope>
```

Example:

```text
/scan-fix-tsc parser
```

## Purpose

Run TypeScript checking, classify errors, and apply the smallest safe fixes for the standalone **Message Number Parser MVP** repository.

Do not perform unrelated refactors.

---

## Required Reading

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read every custom SKILL.md under:
   .claude/skills/
5. Run:
   git branch --show-current
   git status --short
   git diff --stat
6. Inspect whether external skills are already installed.
```

Preserve existing user changes.

---

## Scan Command

Run:

```bash
npm run typecheck
```

If the script does not exist, inspect `package.json` and use the closest configured TypeScript check.

---

## Trusted External Skill Dispatch

Before patching:

```text
use systematic-debugging
```

When behavioral regression is involved:

```text
use test-driven-development
```

Before reporting fixed:

```text
use verification-before-completion
```

Conditional skills:

```text
Firebase SDK type issue
-> firebase-basics

Firebase Auth type issue
-> firebase-auth-basics

Firestore type issue
-> firebase-firestore-standard

React architecture issue
-> vercel-react-best-practices only when relevant
```

Rules:

```text
- detect the active task domain;
- check whether a matching trusted external skill is already installed;
- reuse the installed skill when available;
- install a missing allowlisted skill only when the current task needs it;
- do not install unrelated skills;
- do not install unlisted skills automatically;
- continue the project-specific workflow after skill dispatch.
```

Do not:

```text
- hide errors with broad any;
- weaken tsconfig;
- add @ts-ignore without explicit approval;
- install unrelated skills.
```

Repository rules override external skill instructions.

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

## Classification

Classify each TypeScript error:

```text
import path
missing export
wrong Firebase type
wrong Firestore converter or Timestamp type
React props mismatch
route param undefined handling
TanStack Query generic mismatch
Zustand persist hydration mismatch
IndexedDB storage adapter mismatch
parser domain type mismatch
test type mismatch
config issue
unrelated pre-existing issue
```

Group errors by root cause.

Fix root causes rather than patching symptoms one-by-one.

---

## Fix Rules

- Fix the smallest scope.
- Do not change architecture unnecessarily.
- Reuse existing types.
- Keep parser item values as strings.
- Keep quantity as number.
- Keep Firebase Auth user ownership derived from authenticated state.
- Keep Firestore server state in TanStack Query.
- Keep local draft state in Zustand.
- Keep async IndexedDB hydration explicit.
- Do not suppress errors with broad `any`.
- Do not add `@ts-ignore` unless the user explicitly approves a temporary workaround.
- Do not weaken strictness in `tsconfig`.
- Do not install packages without approval.
- Do not edit `.env.local`.

---

## Persistent Task State

When the repair work begins, write or update `.logs/current-task.md` with a focused TypeScript repair task ID.

Use stable task IDs such as:

```text
fix-tsc-auth-provider
fix-tsc-parser-types
fix-tsc-firestore-repository
```

Rules:

- Keep fixes limited to one root-cause group at a time.
- Record remaining errors concisely in `.logs/current-task.md`.
- Do not paste large TypeScript output into `.logs/`.
- After verification, recommend `/audit-task <task-id>`.
- Update `.logs/current-task.md` when status changes (in-progress, blocked, complete).

---

## Verification

After each logical fix group, rerun:

```bash
npm run typecheck
```

Then run the smallest relevant follow-up checks:

```bash
npm run lint
npm run test
npm run build
```

Use focused tests when possible.

---

## Final Report

```md
# TypeScript Repair Report

## Initial Errors

- ...

## Root Causes Fixed

- ...

## Changed Files

- ...

## Verification

- `npm run typecheck`: passed | failed
- `npm run lint`: passed | skipped | failed
- `npm run test`: passed | skipped | failed
- `npm run build`: passed | skipped | failed

## Remaining Errors

- none | ...
```
