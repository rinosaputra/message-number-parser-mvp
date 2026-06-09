# Skill: start

## Command

```text
/start
```

Optional:

```text
/start <phase-number>
```

Example:

```text
/start 0
```

## Purpose

Start or resume implementation of the standalone **Message Number Parser MVP** repository safely.

Use this skill when entering the project for the first time or when beginning one roadmap phase.

---

## Required Reading

Before modifying files:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read ROADMAP.md.
4. Read README.md if it exists.
5. Read every custom SKILL.md under:
   .claude/skills/
6. Read .logs/session-resume.md if available.
7. Read the matching .logs/phase-<number>-task-groups.md if available.
8. Run:
   git branch --show-current
   git status --short
   git log -1 --oneline
9. Inspect whether external skills are already installed.
10. Inspect available skill CLI commands:
    npx skills --help
```

If Git is not initialized, report that clearly and continue only if the user requested initial setup.

When implementation begins, write `.logs/current-task.md` using the format below. Keep it concise. After successful completion, update its `Status` field. If the active multi-step phase has no plan yet, recommend running `/group-task-phase <number>` before writing `current-task.md`.

`current-task.md` format:

```md
# Current Task

## Identity

- Task ID:
- Phase:
- Group:
- Status:
- Branch:

## Scope

- ...

## Files Expected

- ...

## Verification Required

- ...

## Last Known State

- ...

## Next Action

- ...
```

---

## Trusted External Skill Dispatch

Before implementation:

```text
1. Detect the active task domain.
2. Check whether a matching trusted external skill is already installed.
3. Reuse the installed skill when available.
4. If the required trusted allowlisted skill is missing, install only that skill.
5. Do not install unlisted skills automatically.
6. Continue the project-specific workflow after skill dispatch.
```

Repository rules override external skill instructions.

Domain-aware mapping for this project:

```text
repository or environment setup
-> firebase-basics when Firebase setup is involved
-> firebase-local-env-setup when emulator or local Firebase environment is involved

authentication phase
-> firebase-auth-basics

Firestore persistence phase
-> firebase-firestore-standard

Firestore Security Rules
-> firestore-security-rules-auditor

UI phase
-> shadcn
-> web-design-guidelines after implementation

debugging
-> systematic-debugging

before completion
-> verification-before-completion
```

Rules:

```text
- detect earliest incomplete roadmap task;
- install only required trusted skills;
- run exactly one smallest implementation scope;
- do not install skills for later phases;
- do not eagerly install the full allowlist.
```

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

## Phase Selection

If the user supplies a phase number:

```text
- read that phase;
- inspect prerequisites;
- start only the smallest first task in that phase.
```

If no phase number is supplied:

```text
- identify the earliest incomplete phase;
- inspect whether prior exit criteria are satisfied;
- start only the smallest next task.
```

Do not jump ahead.

---

## New Repository Rule

If the repository is empty and Phase 0 is active:

```text
- initialize Vite React TypeScript only;
- install only approved dependencies needed by the selected task;
- create documentation and config incrementally;
- verify after each logical scope;
- avoid implementing all phases at once.
```

Approved baseline:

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
idb-keyval
Vitest
ESLint
Prettier
```

---

## Implementation Rules

- Make one small logical change.
- Reuse existing files and components.
- Keep parsing logic pure and outside React components.
- Keep Firestore calls behind repository helpers.
- Keep Firebase Auth session state inside Firebase.
- Keep Firestore server state inside TanStack Query.
- Keep draft state inside Zustand persisted to IndexedDB.
- Keep small UI preferences inside Zustand persisted to localStorage.
- Do not use custom cookies.
- Do not enable Firestore persistent offline cache automatically.
- Do not introduce deferred scope.
- Do not overwrite `.env.local`.

---

## Verification

Run the smallest relevant check after the selected task.

Preferred order:

```text
focused check
npm run format
npm run lint
npm run typecheck
npm run test
npm run build
```

Use only applicable commands.

If the phase involves authentication, verify the auth flow against the Firebase Auth Emulator before marking verification complete.

Do not push or merge automatically.

---

## Output Format

```md
## Started

- Phase:
- Task:

## Changed Files

- ...

## Verification

- ...

## ROADMAP.md Status

- ...

## Recommended Next Task

- Exactly one small task.
```
