# Skill: audit-task

## Command

```text
/audit-task <task-id-or-group>
```

Examples:

```text
/audit-task phase-3-group-1
/audit-task setup-parser-types
/audit-task auth-provider
```

## Purpose

Audit one focused implementation task or one task group and automatically save a concise Markdown report.

Output:

```text
.logs/tasks/<task-id>-audit.md
```

This skill is read-only for application source code unless the user explicitly requests repair.

---

## Mandatory Reading

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read .logs/current-task.md if available.
5. Read the matching .logs/phase-<number>-task-groups.md when task ID references a phase group.
6. Read .logs/tasks/<task-id>-audit.md if a previous audit exists.
7. Inspect relevant source files.
8. Run:
   git branch --show-current
   git status --short
   git diff --stat
   git log -1 --oneline
```

---

## Task ID Rule

Normalize the user input into `kebab-case`.

Examples:

```text
Phase 3 Group 1
-> phase-3-group-1

Auth Provider
-> auth-provider
```

Write:

```text
.logs/tasks/<normalized-task-id>-audit.md
```

Create `.logs/tasks/` if missing.

---

## Audit Method

For the requested task:

```text
1. Identify expected scope.
2. Read matching task-group checklist if available.
3. Inspect changed and related files.
4. Confirm implementation behavior.
5. Run the smallest relevant verification.
6. Record:
   - verified items;
   - partially implemented items;
   - missing items;
   - blocked items;
   - unrelated changes;
   - remaining risks.
7. Write the audit Markdown.
8. Re-read the written file.
9. Report exactly one recommended next action.
```

---

## Generated Audit Structure

```md
# Task Audit — <task-id>

## Task Scope

- ...

## Repository State

- Branch:
- Latest commit:
- Working tree:

## Checklist Review

| Item | Status | Evidence | Notes |
|---|---|---|---|

## Changed Files Review

| File | In Scope | Notes |
|---|---:|---|

## Verification

- `command`: passed | failed | skipped | blocked

## Findings

### Critical

### Important

### Minor

## Recommended Next Action

- Exactly one smallest action.

## Commit Readiness

- ready | not ready
- reason:
```

---

## Safety Rules

- Do not modify source files.
- Do not commit.
- Do not push.
- Do not install application dependencies.
- Do not start broad runtime services unless verification requires them.
- Do not run `taskkill /f /im node.exe`.
- Stop only verified PIDs started by the active task.
