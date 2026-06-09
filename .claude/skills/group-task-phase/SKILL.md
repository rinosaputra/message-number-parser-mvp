# Skill: group-task-phase

## Command

```text
/group-task-phase <phase-number>
```

Example:

```text
/group-task-phase 4
```

## Purpose

Convert one roadmap phase into small, safe, implementation-ready task groups for the standalone **Message Number Parser MVP** repository.

This skill creates a plan only. Do not modify source files unless the user explicitly asks to execute one group.

---

## Required Reading

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read README.md if relevant.
5. Inspect existing source files related to the requested phase.
6. Run:
   git branch --show-current
   git status --short
   git log -1 --oneline
```

---

## Grouping Rules

Create groups that:

- represent one logical scope;
- can usually be completed in one commit;
- minimize overlapping file edits;
- respect dependency order;
- separate setup, domain logic, UI, tests, and docs where helpful;
- avoid deferred scope;
- identify safe parallel read-only audits;
- keep mutable operations sequential.

Use maximum safe parallel execution only for independent work.

### Safe to Parallelize

```text
read-only file discovery
documentation reading
package audit
route audit
test discovery
static source analysis
```

### Keep Sequential

```text
package installation
package-lock.json changes
overlapping source edits
Firebase rules edits
route configuration edits
shared store edits
Git operations
dev server on same port
```

---

## Framework-Aware Planning

Keep plans aligned with:

```text
Vite + React + TypeScript
Firebase Auth
Cloud Firestore
React Router
TanStack Query
Zustand
IndexedDB via idb-keyval
Vitest
```

Do not introduce:

```text
Next.js
Prisma
SQL
Better Auth
custom backend
OpenSpec
```

unless explicitly requested.

---

## Output Format

```md
# Phase <number> Task Groups

## Phase Goal

- ...

## Current Repository State

- ...

## Task Groups

### Group 1 — <title>

**Purpose**
- ...

**Depends on**
- none | Group N

**Files likely touched**
- ...

**Implementation**
- ...

**Verification**
- ...

**Suggested commit**
- `type(scope): message`

### Group 2 — <title>
...

## Parallelization Notes

### Safe parallel read-only work
- ...

### Must remain sequential
- ...

## Recommended Starting Group

- Exactly one smallest first group.
```

Do not edit files during `/group-task-phase`.
