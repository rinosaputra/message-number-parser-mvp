# Skill: safe-commit

## Command

```text
/safe-commit
```

Optional:

```text
/safe-commit "feat(parser): add deterministic number parser"
```

## Purpose

Create one safe Git commit for the standalone **Message Number Parser MVP** repository.

Review changes carefully, prevent accidental secret commits, run the smallest relevant verification, and commit only the intended logical scope.

Do not push.

---

## Required Reading and Inspection

Run:

```bash
git branch --show-current
git status --short
git diff --stat
git diff -- . ':!.env.local'
```

Read:

```text
AGENTS.md
CLAUDE.md
ROADMAP.md
```

Inspect changed files.

When `.logs/current-task.md` is available, check whether the commit scope matches the recorded task. If the scope diverges, report it and recommend `/audit-task` before committing.

When `.logs/tasks/<task-id>-audit.md` is available, verify all findings are resolved before committing.

---

## Trusted External Skill Dispatch

Before commit:

```text
use verification-before-completion

for medium or large diff:
  use requesting-code-review
```

Domain-aware dispatcher:

```text
if commit includes parser changes:
  consider systematic-debugging when a bug is being fixed
  consider test-driven-development when adding a new test set

if commit includes Firebase Auth changes:
  consider firebase-auth-basics

if commit includes Firestore changes:
  consider firebase-firestore-standard

if commit includes Firestore Security Rules changes:
  consider firestore-security-rules-auditor

if commit includes Firebase initialization or emulator setup changes:
  consider firebase-basics
  consider firebase-local-env-setup when local environment is involved

if commit includes UI changes:
  consider web-design-guidelines for a visual audit
```

Rules:

```text
- do not install skills during commit staging;
- if required verification skill is missing, report it before staging;
- do not auto-update external skills;
- keep one logical commit;
- prevent secret files from being committed.
```

Repository rules override external skill instructions.

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

## Secret Safety Check

Before staging, ensure the commit does not include:

```text
.env.local
Firebase user credentials
passwords
tokens
private keys
service-account JSON
raw production data
large local cache files
node_modules
dist
coverage
.screenshots
.logs/playwright
.logs/screenshot-diffs
```

Do not commit raw `.env` values, secrets, or large runtime logs even if they are written under `.logs/`. `.logs/` is for concise, reviewed planning and audit Markdown only.

Confirm `.gitignore` protects local files.

Search staged or changed files for suspicious strings:

```text
apiKey
password
token
secret
private_key
client_email
BEGIN PRIVATE KEY
```

Firebase Web App config may be stored in `.env.local` only for this project workflow. Do not commit real values.

---

## Logical Scope Rule

Commit one logical scope only.

If unrelated changes exist:

1. report them;
2. stage only the intended files;
3. leave unrelated files untouched.

Do not use:

```bash
git add .
```

unless every changed file is reviewed and belongs to the same scope.

Prefer explicit paths:

```bash
git add path/to/file-a path/to/file-b
```

---

## Verification

Run the smallest relevant verification before committing.

Examples:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

For a narrow parser change, run focused parser tests first.

If verification fails:

```text
- do not commit;
- report the failure;
- suggest the smallest repair.
```

---

## Commit Message

Use Conventional Commits:

```text
feat(auth): add firebase login persistence
feat(parser): add deterministic number parser
feat(history): save parsing records to firestore
feat(storage): persist parser drafts in indexeddb
fix(parser): preserve leading zero values
test(parser): cover repeated group extraction
docs(readme): document firebase setup
chore(app): initialize vite project
```

If the user supplies a commit message, validate that it matches the actual scope.

---

## Commit Flow

```bash
git add <reviewed paths>
git diff --cached --stat
git diff --cached
git commit -m "<message>"
git log -1 --oneline
git status --short
```

Do not push.

When the commit closes a logged task, append the commit hash to `.logs/session-resume.md` and mark the task done in `.logs/tasks/<task-id>-audit.md` if present. Keep these writes minimal — they are bookkeeping, not commit content.

---

## Output Format

```md
## Commit Created

- `<hash>` — `<message>`

## Included Files

- ...

## Verification

- `command`: passed | skipped

## Remaining Uncommitted Changes

- none | ...

## Task Logging

- `.logs/current-task.md`: updated with commit ref | not updated (no active task)
```

When a task audit exists, update `.logs/tasks/<task-id>-audit.md` with the commit hash and the updated checklist status.
