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

## Output File Rule

Always write the generated plan to:

```text
.logs/phase-<phase-number>-task-groups.md
```

Do not only print the plan in chat. After writing, re-read the file, confirm the heading, confirm the checklist traceability, confirm exactly one recommended starting group, and report the file path.

---

## Required Reading

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md — read the COMPLETE requested phase, including checklist AND exit criteria.
4. Read README.md if relevant.
5. Read every custom SKILL.md under:
   .claude/skills/
6. Read .logs/phase-<phase-number>-task-groups.md if it already exists.
7. Inspect existing source files related to the requested phase.
8. Run:
   git branch --show-current
   git status --short
   git log -1 --oneline
9. Inspect whether external skills are already installed.
```

---

## Traceability Requirement

Every generated plan MUST include a **Source Checklist Traceability** table that maps each item in the ROADMAP.md checklist and exit criteria to exactly one of:

- one specific task group, with a short verification note;
- "deferred to Phase N" with a one-line reason.

If a roadmap item cannot be mapped, do not silently drop it. Either create a group for it, mark it deferred, or report it to the user before producing the plan.

---

## Trusted External Skill Dispatch

Use `writing-plans` before generating task groups.

Before planning:

```text
1. Detect the active task domain.
2. Check whether a matching trusted external skill is already installed.
3. Reuse the installed skill when available.
4. If the required trusted allowlisted skill is missing, install only that skill.
5. Do not install unlisted skills automatically.
6. Continue the project-specific workflow after skill dispatch.
```

Repository rules override external skill instructions.

Every generated phase plan MUST include a **Relevant Trusted Skills** table that maps every task group to its required skill:

```md
## Relevant Trusted Skills

| Task Group | Required Skill | Install If Missing? | Reason |
|---|---|---|---|
```

Rules:

```text
- read the full phase checklist and exit criteria;
- map every roadmap checklist item into exactly one group or explicitly defer it;
- use checkbox syntax;
- identify phase-specific trusted skills;
- do not install skills during planning unless user explicitly requests execution.
```

Framework-aware mapping:

```text
Firebase baseline
-> firebase-basics

Firebase emulator
-> firebase-local-env-setup

Authentication
-> firebase-auth-basics

Firestore data
-> firebase-firestore-standard

Firestore rules
-> firestore-security-rules-auditor

UI
-> shadcn
-> frontend-design when creating a major page
-> web-design-guidelines for audit

Playwright
-> playwright-cli
```

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

## Grouping Rules

Create groups that:

- represent one logical scope;
- can usually be completed in one commit;
- minimize overlapping file edits;
- respect dependency order;
- separate setup, domain logic, UI, tests, and docs where helpful;
- avoid deferred scope (mark deferred items explicitly in the traceability table);
- identify safe parallel read-only audits;
- keep mutable operations sequential.

Each group MUST contain:

```text
### Purpose
### Depends On
### Files Likely Touched
### Checklist             (use - [ ] checkbox syntax)
### Verification          (use - [ ] checkbox syntax)
### Exit Criteria         (use - [ ] checkbox syntax)
### Suggested Commit
```

Numbered implementation steps are allowed as guidance inside a group, but they MUST NOT replace the checkbox-based Checklist, Verification, and Exit Criteria as the progress tracker.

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

## Premature Work

Identify and exclude work that belongs to later phases. For example:

- Do not create a parser-draft store in an authentication phase.
- Do not introduce a parsing-history repository in a UI phase.
- Do not create parsing routes or history pages in a router-bootstrap phase.

If a group would need a later-phase component only to clean it up, record the integration requirement as a deferred note instead of implementing the later component early.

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

## Authentication-Specific Grouping Rules

When the requested phase is the authentication phase (Phase 2) or contains auth-flow work, every group MUST explicitly check for:

```text
auth hydration loading state
single app-level onAuthStateChanged subscription
protected-route guard
public-only-route guard
Remember me checkbox wired to setPersistence
browserLocalPersistence when Remember me is checked
browserSessionPersistence when Remember me is unchecked
setPersistence called BEFORE signIn
friendly auth error mapping with focused tests
signOut + queryClient.clear() boundary
no manual Firebase token persistence
Firebase Auth Emulator verification
```

If a group is responsible for a logout boundary, it MUST include the deferred parser-draft-cleanup note when that store does not yet exist.

---

## Completion Rule

Do not mark the entire phase complete merely because every generated group ran. After the user finishes the last group, they (or a follow-up audit) must confirm every exit criterion in the ROADMAP.md phase is satisfied.

---

## Output Format

```md
# Phase <number> Task Groups

## Phase Goal

- ...

## Source Checklist Traceability

| ROADMAP.md requirement | Task group | Verification |
|---|---|---|

## Relevant Trusted Skills

| Task Group | Required Skill | Install If Missing? | Reason |
|---|---|---|---|

## Current Repository State

- ...

# Task Groups

## Group 1 — <title>

### Purpose

...

### Depends On

...

### Files Likely Touched

- ...

### Checklist

- [ ] ...

### Verification

- [ ] ...

### Exit Criteria

- [ ] ...

### Suggested Commit

`type(scope): message`

## Group 2 — <title>
...

# Parallelization Notes

## Safe parallel read-only work

- ...

## Must remain sequential

- ...

## Recommended Starting Group

- Exactly one smallest first group.
```

Do not edit files during `/group-task-phase`.
