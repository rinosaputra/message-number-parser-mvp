# Skill: continue-task

## Command

```text
/continue-task
```

Optional:

```text
/continue-task <short task description>
```

## Purpose

Resume an interrupted implementation task in the standalone **Message Number Parser MVP** repository.

Continue the same logical scope only. Do not expand the task into unrelated features.

---

## Required Reading

Before changing files:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read README.md if relevant.
5. Read every custom SKILL.md under:
   .claude/skills/
6. Read .logs/current-task.md when available.
7. Read the matching .logs/phase-<number>-task-groups.md when the active task references a phase group.
8. Read the latest matching .logs/tasks/<task-id>-audit.md when available.
9. Run:
   git branch --show-current
   git status --short
   git diff --stat
   git log -1 --oneline
10. Inspect whether external skills are already installed.
```

Inspect changed files first.

---

## Resume Logic

1. Determine the active logical task from:
   - `.logs/current-task.md` when available;
   - uncommitted changes;
   - the user-provided task description;
   - current roadmap phase and its exit criteria;
   - incomplete adjacent files.
2. If `.logs/current-task.md` is missing:
   - inspect `git diff` and infer the likely task;
   - report the inference clearly;
   - create `.logs/current-task.md` only after confirming the inferred scope is grounded.
3. Continue only that scope.
4. Preserve user edits.
5. Avoid broad refactors.
6. Reuse existing components and utilities.
7. Keep state ownership boundaries intact:
   - Firebase Auth for sessions;
   - TanStack Query for Firestore server state;
   - Zustand + IndexedDB for drafts;
   - Zustand + localStorage for small UI preferences.
8. Run focused verification first.
9. Update `README.md` only when setup, route, command, or architecture changes.
10. Update `ROADMAP.md` only after verification passes.
11. Update `.logs/current-task.md` after each meaningful step.
12. If the active task is in the authentication phase, confirm Firebase Auth Emulator verification was performed before declaring the task complete.
13. Do not push or merge automatically.
14. Commit only if the user explicitly asks for a commit or if the active workflow already requires it.
15. Recommend `/audit-task <task-id>` before commit.

### Trusted External Skill Dispatch

```text
detect the active task domain
-> check whether a matching trusted external skill is already installed
-> reuse the installed skill when available
-> install a missing allowlisted skill only when the current task needs it
-> do not install unlisted skills automatically
-> continue the project-specific workflow
```

Domain-aware mapping:

```text
if task contains bug, error, failure, hang, mismatch:
  use systematic-debugging

if task changes Firebase initialization or emulator setup:
  use firebase-basics
  use firebase-local-env-setup when local environment is involved

if task changes Firebase Authentication:
  use firebase-auth-basics

if task changes Firestore persistence:
  use firebase-firestore-standard

if task changes Firestore Security Rules:
  use firestore-security-rules-auditor

if task changes UI:
  use shadcn
  use web-design-guidelines before completion

if task changes React component architecture substantially:
  consider vercel-composition-patterns

if task involves rerender, query churn, or performance:
  consider vercel-react-best-practices

before reporting success:
  use verification-before-completion
```

Do not install unrelated skills. Repository rules override external skill instructions.

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

## Safety Checks

Do not:

```text
- overwrite .env.local
- log Firebase config values
- store auth tokens manually
- enable permissive Firestore rules
- duplicate Firestore records into Zustand
- run taskkill /f /im node.exe
```

If a dev server was started, stop only the verified PID created by this task.

---

## Verification Order

```text
1. focused test or focused typecheck
2. npm run format
3. npm run lint
4. npm run typecheck
5. npm run test
6. npm run build
```

Use only the smallest relevant subset when possible.

---

## Final Report

```md
## Continued Task

- ...

## Changed Files

- ...

## Verification

- `command`: passed | failed | skipped

## ROADMAP.md Status

- ...

## Remaining Blockers

- ...

## Commit

- `<hash>` — `<message>` | not created
```
