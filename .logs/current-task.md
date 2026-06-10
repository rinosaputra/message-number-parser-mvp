---
name: phase-9-group-5-snapshot
description: "Phase 9 Group 5 — Firestore rules tests for parser-config. Current state snapshot taken on user request."
metadata:
  type: task-snapshot
  phase: 9
  group: 5
  date: 2026-06-10
---

# Phase 9 Group 5 — Current State Snapshot

## Status

- All three rules test files exist on disk and are syntactically valid TypeScript (no compile errors).
- `npm run test:rules` is wired up via `@firebase/rules-unit-testing` against the local Firestore emulator at `127.0.0.1:8080`.
- 21 of 27 rules tests passing; 5 still failing in `firestore-parser-versions.rules.test.ts` and `firestore-parser-example-cases.rules.test.ts`.
- `npm run test` (Vitest) is now excluding `*.rules.test.ts` from its default include glob, so the rules suite runs only via `npm run test:rules`.
- The main `npm run test` suite (253 tests) is passing.

## Remaining failures (last run)

1. `parser-versions.rules.test.ts`:
   - "denies reads by a non-owner" — evaluation error at `L115:24` (allow read for versions). Hypothesis: `isExistingOwner` dereferences `resource.data` on a doc the read context cannot see, or the emulator short-circuits a "not found" path.
   - "denies creation when userId does not match auth.uid" — null value at `L124:8` / `L127:8`. The rules check `request.resource.data.parserPresetId` after `userId` check passes; if the spread test fixture has malformed fields the rule engine throws.
2. `parser-example-cases.rules.test.ts`: 4 tests failing with "Null value error" at the create rule.
3. `firestore-parser-presets.rules.test.ts`: all green.

## Hypotheses to investigate next

- The `isOwner` / `isExistingOwner` helper family: needs a re-read to confirm every call site guards against `resource == null`. The read-rule in the `versions` sub-match uses `isExistingOwner()` which is supposed to be safe; if not, the non-owner read fails.
- The create rule for example cases may be dereferencing `request.resource.data.parserVersionId` before the `parserPresetId == presetId` check — order of conditions matters when fields are missing.
- The create rule for parser versions may assume fields like `parserPresetId`, `lifecycle`, `versionNumber` are present; the test fixture must include all of them.

## Next steps (not yet executed)

1. Re-read `firestore.rules` end-to-end, mark every `isOwner` / `isExistingOwner` call site, and confirm each guards `resource` correctly.
2. Re-read the failing tests' fixtures to confirm they include every required field per the rules.
3. Re-run `npm run test:rules` after each fix.
4. Update `.logs/tasks/phase-9-group-5-audit.md` with the final outcome.
5. Run final verification (format, lint, typecheck, test, build).
6. Commit.

## Commits to be made

- `test(rules): add Phase 9 parser-config rules test suite` (or similar) once green.
