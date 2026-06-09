# Skill: continue

## Command

```text
/continue
```

## Purpose

Resume the standalone **Message Number Parser MVP** repository safely.

Report the current project position and recommend exactly one next small task. Do not modify files unless the user explicitly asks to continue implementation automatically.

---

## Required Reading

Run:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read README.md if it exists.
5. Run:
   git branch --show-current
   git status --short
   git log -1 --oneline
```

Inspect the repository tree only as needed.

---

## Resume Rules

1. Treat Git history and working tree as the source of truth.
2. Compare implementation against `ROADMAP.md`.
3. Identify:
   - last completed verified phase;
   - current in-progress phase;
   - blocked items;
   - uncommitted changes;
   - missing Firebase setup if applicable.
4. Do not mark checklist items complete without verification.
5. Do not edit files.
6. Recommend exactly one next small task.
7. Keep the recommendation narrow enough for one logical commit.

---

## Project Boundaries

Do not suggest deferred infrastructure unless the current roadmap requires it.

Avoid suggesting:

```text
custom backend
Next.js
SQL
Prisma
Better Auth
multi-tenant organizations
billing
credits
AI
file upload
workers
external API
Firestore persistent offline cache
```

unless explicitly requested.

---

## Output Format

```md
# Project Resume

## Current Position

- Branch:
- Latest commit:
- Working tree:
- Last verified phase:
- Current phase:
- Firebase setup:
- Main blocker:

## Implemented

- ...

## In Progress or Missing

- ...

## Recommended Next Task

- Exactly one small scoped task.

## Suggested Commit Message

- `type(scope): message`
```

Do not modify files during `/continue`.
