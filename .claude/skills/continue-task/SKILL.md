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
5. Run:
   git branch --show-current
   git status --short
   git diff --stat
   git log -1 --oneline
```

Inspect changed files first.

---

## Resume Logic

1. Determine the active logical task from:
   - uncommitted changes;
   - the user-provided task description;
   - current roadmap phase and its exit criteria;
   - incomplete adjacent files.
2. Report the inferred active task briefly.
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
11. If the active task is in the authentication phase, confirm Firebase Auth Emulator verification was performed before declaring the task complete.
12. Do not push or merge automatically.
13. Commit only if the user explicitly asks for a commit or if the active workflow already requires it.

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
