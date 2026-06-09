# Skill: ui-from-studio

## Command

```text
/ui-from-studio <request>
```

Examples:

```text
/ui-from-studio buatkan login page
/ui-from-studio buatkan dashboard parser
/ui-from-studio buatkan table riwayat parsing
```

## Purpose

Adapt UI references from local Shadcn Studio blocks into the standalone **Message Number Parser MVP** repository.

The reference library is local:

```text
E:\shadcn-ui-studio\nextjs\*
```

Read available block documentation when present:

```text
README.md
BLOCK_DETAILS.md
```

The target app uses **Vite + React + TypeScript**, not Next.js.

---

## Mandatory Preparation

Before editing:

```text
1. Read AGENTS.md.
2. Read CLAUDE.md.
3. Read the active ROADMAP.md phase.
4. Read every custom SKILL.md under:
   .claude/skills/
5. Audit existing components.
6. Search the local Shadcn Studio reference block.
7. Read the block README.md or BLOCK_DETAILS.md if available.
8. Inspect:
   E:\shadcn-ui-studio\nextjs\components\ui
9. Run:
   git branch --show-current
   git status --short
10. Inspect whether external skills are already installed.
```

Preserve user changes.

---

## Adaptation Rules

### Reuse First

1. Reuse existing `src/components/ui/*` primitives.
2. Reuse existing shared components.
3. Copy additional UI components from:

```text
E:\shadcn-ui-studio\nextjs\components\ui
```

only if they are not available from official shadcn/ui and are genuinely needed.

### Convert Next.js Patterns

Do not copy Next.js architecture blindly.

Replace or remove:

```text
next/link
next/image
useRouter from next/navigation
server components
"use server"
Next.js route groups
Next.js App Router layouts
Next.js metadata
Next.js API handlers
```

Use:

```text
react-router-dom
standard React components
Vite asset imports
client-side hooks
```

### Approved UI-Only Dependencies

You may install presentation-only dependencies after auditing the block when genuinely needed, including:

```text
motion
framer-motion
```

Before installation, report:

```text
purpose
advantages
disadvantages
impact
alternatives
recommendation
```

Do not install non-UI dependencies without explicit approval.

### Forbidden Dependency Expansion

Do not introduce:

```text
state management other than Zustand
data fetching other than TanStack Query
backend dependencies
Next.js
database packages
auth packages other than Firebase
chart libraries unless specifically requested
form libraries unless specifically requested
```

---

## Trusted External Skill Dispatch

Workflow:

```text
audit existing UI
-> inspect local Shadcn Studio reference
-> use shadcn for official primitive lifecycle
-> adapt Next.js block to Vite React
-> use frontend-design for a new major page or visual redesign
-> use web-design-guidelines before completion
-> use vercel-composition-patterns only when component API becomes complex
-> use vercel-react-best-practices only when performance evidence exists
```

Rules:

```text
- detect the active task domain;
- check whether a matching trusted external skill is already installed;
- reuse the installed skill when available;
- install a missing allowlisted skill only when the current task needs it;
- ensure shadcn is available;
- ensure web-design-guidelines is available;
- install frontend-design only for major visual tasks;
- do not install optional React skills eagerly;
- preserve src/ folder structure;
- do not copy Next.js routing or server code;
- do not install backend packages;
- continue the project-specific workflow after skill dispatch.
```

Repository rules override external skill instructions.

Reference: `AGENTS.md` -> **External Skill Usage Policy**.

---

## Project-Specific UI Targets

Routes:

```text
/login
/register
/dashboard
/parsing/new
/history
/history/:parsingId
```

Parser result tabs:

```text
Table
Raw Groups
JSON
Trace
```

Parser actions:

```text
Run Parser
Save Result
Reset Sample
Clear Input
Clear Local Draft
```

Summary cards:

```text
Code
Source Rows
Extracted Groups
Atomic Items
Total Quantity
Warnings
```

Use clear distinction between:

```text
local draft
saved Firestore record
```

---

## Component Placement

Use:

```text
src/components/ui/
-> shadcn primitives only

src/components/shared/
-> reusable composed components

src/features/auth/components/
-> auth-specific UI

src/features/parser/components/
-> parser-specific UI

src/features/parsing-history/components/
-> history-specific UI
```

Do not place feature-specific components in `src/components/ui`.

---

## Styling Rules

- Prefer semantic theme tokens.
- Avoid hardcoded palette classes when a semantic class exists.
- Preserve responsive behavior.
- Prioritize polished desktop presentation.
- Keep mobile usable.
- Keep accessibility basics:
  - labels;
  - focus states;
  - keyboard-friendly controls;
  - sensible button text;
  - alert messages;
  - table scroll containers.

---

## Data and State Boundaries

UI must respect:

```text
Firebase Auth
-> authenticated user and persistence

TanStack Query
-> Firestore server state

Zustand + IndexedDB
-> local parser draft

Zustand + localStorage
-> lightweight UI preferences
```

Do not put Firestore reads directly in presentation components if a repository and query hook should own them.

Do not store auth tokens manually.

---

## Verification

After UI work:

```bash
npm run format
npm run lint
npm run typecheck
npm run test
npm run build
```

Run focused browser verification when practical.

If a dev server is started, stop only the PID created by the active task.

Never run:

```text
taskkill /f /im node.exe
```

---

## Persistent Task State and Resume

When implementing or adapting UI:

- Write or update `.logs/current-task.md` with a focused task ID using a stable, kebab-case slug.
- Use a stable task ID of the form `ui-<route-or-feature>` (e.g. `ui-login-page`, `ui-dashboard`, `ui-parsing-new`, `ui-history`).
- Record the local Shadcn Studio reference path used (block, source link, notes).
- After verification, recommend running `/audit-task <task-id>`.
- After UI implementation, recommend `/create-page-screenshot` for visual evidence.

The skill does not commit screenshots and does not modify source code outside the UI scope.

---

## Final Report

```md
## Adapted UI

- ...

## Source Reference

- Block:
- Local path:
- Documentation read:

## Dependencies

- Added:
- Reused:
- Skipped:

## Changed Files

- ...

## Verification

- `npm run format`: passed | failed
- `npm run lint`: passed | failed
- `npm run typecheck`: passed | failed
- `npm run test`: passed | failed
- `npm run build`: passed | failed

## Remaining Notes

- ...
```
