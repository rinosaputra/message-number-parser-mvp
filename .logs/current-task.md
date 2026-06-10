---
name: current-task
description: "Active task: validate Phase 9 Group 1 (parser-config types & Zod schemas) and Group 2 (parser-config Firestore repositories)"
metadata:
  type: current-task
  phase: 9
  task-groups: [1, 2]
---

# Current Task — Phase 9 Group 1 & Group 2 Validation

Date: 2026-06-10
Branch: `dev`
Last commit: `8a12e32 feat(parser-config): add firestore repositories for presets, versions, and example cases`

## Status

Both Group 1 (parser-domain types & Zod schemas) and Group 2 (parser-config
Firestore repositories) are **complete and verified**. The audit lives at
`.logs/tasks/phase-9-group-1-2-audit.md`.

## Verification evidence

- `npm run format:check`: passed
- `npm run typecheck`: passed
- `npm run test -- src/features/parser-config`: passed (74 tests, 4 files)
- `npm run test`: passed (253 tests, 5 skipped, 0 failed)
- `npm run lint`: 1 unrelated pre-existing error in `tests/e2e/auth-flow.spec.ts` (`allCookies` unused) — not in scope for Phase 9

## Deviations

- `nextVersionNumber` uses read-then-write instead of a `runTransaction` wrapper. The source file documents why. The `versionNumber` field is a monotonic display hint, not a unique key, so concurrent publishes cannot corrupt data.

## Next steps

Group 3 (TanStack Query keys and hooks) is unblocked. Group 4 (Firestore rules) and Group 5 (rules tests) are independent and can be picked up in parallel. Group 6 (built-in H1 preset) is the last in this phase and depends only on Group 1.

The unrelated `allCookies` lint error in `tests/e2e/auth-flow.spec.ts` should be fixed before the next phase closes.
