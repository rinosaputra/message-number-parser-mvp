---
name: phase-9-group-6-snapshot
description: "Phase 9 Group 6 — Built-in H1 preset and backward compatibility. Completed on 2026-06-10."
metadata:
  type: task-snapshot
  phase: 9
  group: 6
  date: 2026-06-10
---

# Phase 9 Group 6 — Current State Snapshot

## Status

- `BUILT_IN_PARSERS["h1"]` registry exists at
  `src/features/parser-config/lib/built-in-parsers.ts` and
  delegates the H1 executor to `parseNumberMessage` (no behavior
  change).
- `isBuiltIn`, `getBuiltInParser`, `executeBuiltInParser`,
  `listBuiltInParserIds` helpers exist at
  `src/features/parser-config/lib/built-in-parser.helpers.ts`.
- 11 new unit tests in
  `src/features/parser-config/lib/__TESTS__/built-in-parsers.test.ts`
  cover registry shape, helper contracts, the H1 default summary
  (`Code: H1 / Source Rows: 12 / Extracted Groups: 13 / Atomic
Items: 93 / Total Quantity: 395`), and the `missing-equals`
  error path.
- README has a new "Built-in vs User-Created Parser Presets"
  section, surfaces `test:rules` / `typecheck:rules` in the
  Scripts table, and adds `parser-config/` to the source-layout
  tree.
- `npm run format`, `npm run lint` (1 pre-existing unrelated
  error), `npm run typecheck`, `npm run test` (264 passed), and
  `npm run build` are all green.
- `/parsing/new` was deliberately left untouched; the G6 module
  is a pure registry + helpers that Phase 11's parser-picker UI
  will consume.

## Open Phase 9 follow-ups (unchanged from G5)

- The publish-flow rule bug is still latent: a client cannot
  produce a `lifecycle: "published"` document because the rules
  require `lifecycle == "draft"` on `create` and reject any
  `lifecycle` mutation on `update`. The G5 audit flagged this
  for a G4/G5 follow-up. G6 does not depend on the publish path.
- The pre-existing `allCookies` lint error in
  `tests/e2e/auth-flow.spec.ts:79` predates Phase 9.

## Suggested next task

Phase 9 is structurally complete on the data + UI scaffolding
side, with the only remaining work being the publish-flow rule
fix. The natural next step is to:

1. Reconcile the publish-flow rule bug (allow `lifecycle: draft →
published` via `update` in `firestore.rules`, or change the
   repository to create a new published sibling with `lifecycle:
"published"` directly).
2. Re-run `npm run test:rules` against a live Firestore Emulator
   to confirm the rules-test gate stays green.
3. Run `/audit-phase 9` to close out the phase and bump the
   `1.0.2` baseline.

## Commits to be made

- `feat(parser-config): expose h1 parser as a built-in preset and
document built-in vs user-created` (G6 itself, plus README and
  `phase-9-task-groups.md` checklist updates, plus the G6 audit
  under `.logs/tasks/`). Not yet committed — awaiting user
  approval.
