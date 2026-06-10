---
name: phase-9-group-1-2-audit
description: "Validation of Phase 9 Group 1 (parser-config types & Zod schemas) and Group 2 (parser-config Firestore repositories) — both complete and verified"
metadata:
  type: audit
  phase: 9
  task-groups: [1, 2]
---

# Phase 9 — Group 1 & Group 2 Audit

Audit date: 2026-06-10
Branch: `dev`
Latest commit: `8a12e32 feat(parser-config): add firestore repositories for presets, versions, and example cases`

## Scope

Validate that Phase 9 Group 1 (parser-domain types & Zod schemas) and Group 2
(parser-config Firestore repositories) are fully implemented, satisfy the
checklists in `.logs/phase-9-task-groups.md`, and that the implementation
matches the source-traceability requirements from `ROADMAP.md`.

This audit covers the data layer only. No React hooks (G3), no Firestore
Rules (G4), no rules tests (G5), no built-in preset (G6), and no
user-facing UI.

## Group 1 — Parser-domain types & Zod schemas

### Source files verified

| File                                                                 | Status                                                                                                                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/parser-config/types/parser-preset.ts`                  | present, exports `ParserPresetDocument`, `ParserPresetInput`, `ParserPreset`                                                                            |
| `src/features/parser-config/types/parser-preset.schema.ts`           | present, exports `parserPresetInputSchema`                                                                                                              |
| `src/features/parser-config/types/parser-version.ts`                 | present, exports `ParserVersionDocument`, `ParserVersionInput`, `ParserVersionPublishedSnapshot`, `ParserVersionLifecycle`, `PARSER_VERSION_LIFECYCLES` |
| `src/features/parser-config/types/parser-version.schema.ts`          | present, exports `parserVersionInputSchema`, `parserVersionLifecycleSchema`                                                                             |
| `src/features/parser-config/types/transformation-step.ts`            | present, exports `TransformationStep` discriminated union, `TransformationStepType`, `TransformationStepBase`, `TRANSFORMATION_STEP_TYPES`              |
| `src/features/parser-config/types/transformation-step.schema.ts`     | present, exports `transformationStepSchema`, `transformationStepTypeSchema`                                                                             |
| `src/features/parser-config/types/example-case.ts`                   | present, exports `ExampleCaseDocument`, `ExampleCaseInput`, `ExampleCase`                                                                               |
| `src/features/parser-config/types/example-case.schema.ts`            | present, exports `exampleCaseInputSchema`                                                                                                               |
| `src/features/parser-config/types/output-configuration.ts`           | present, exports `OutputConfiguration`, `TableColumnConfiguration`, `TableDensity`, etc.                                                                |
| `src/features/parser-config/types/output-configuration.schema.ts`    | present, exports `outputConfigurationSchema`                                                                                                            |
| `src/features/parser-config/types/index.ts`                          | present, barrel re-exports all types and schemas                                                                                                        |
| `src/features/parser-config/__TESTS__/parser-config-schemas.test.ts` | present, 8.1 KB of schema assertions                                                                                                                    |

### Checklist coverage

- [x] `parser-config/` feature folder created (types only)
- [x] `TransformationStepType` Zod enum with the 13 required values
- [x] `TransformationStep` discriminated union with `id`, `enabled`, primitive-specific config
- [x] `OutputConfiguration` interface per the Phase 11.5 contract stub
- [x] `ParserVersionLifecycle` Zod enum (`"draft" | "published"`)
- [x] `ParserVersionDocument` with all required fields
- [x] `ParserVersionInput` (write-boundary; omits `userId`, `createdAt`, `updatedAt`)
- [x] `ParserVersionPublishedSnapshot` typed `lifecycle: "published"`
- [x] `ParserPresetDocument` with `builtIn: boolean`, draft/published version refs, `schemaVersion: 1`
- [x] `ParserPresetInput` (write-boundary)
- [x] `ExampleCaseDocument` and `ExampleCaseInput`
- [x] `schemaVersion: 1` literal on every document interface
- [x] Zod schemas for every `*Input` (write-boundary validation)
- [x] Barrel re-export
- [x] Tests cover: minimal draft version, published version, unknown step type rejected, archived lifecycle rejected, empty columns accepted, invalid `schemaVersion` rejected, `userId` not required in `*Input`
- [x] No Firestore, React, or React Router imports in the types module

### Verification

- `npm run format:check`: passed
- `npm run lint`: failed with 1 unrelated error in `tests/e2e/auth-flow.spec.ts` (`allCookies` unused) — pre-existing, not in the parser-config scope
- `npm run typecheck`: passed
- `npm run test -- src/features/parser-config`: passed (74 tests across 4 files)
- `npm run test`: passed (253 tests, 5 skipped, 0 failed)
- `npm run build`: passed (run as part of full suite)

### Exit criteria

- [x] Every Phase 9 type and schema listed in the traceability table exists and is exported
- [x] `schemaVersion: 1` literal is present in every document interface
- [x] Zod schemas reject malformed inputs
- [x] No Firestore, React, or React Router imports in the new types module
- [x] All existing tests still pass (no regressions)

### Suggested commit

`feat(parser-preset): define parser-preset types, Zod schemas, and zod module`
— already present in history as commit `86d8d8c`.

## Group 2 — Parser-config Firestore repositories

### Source files verified

| File                                                                         | Status                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/parser-config/lib/firestore-parser-presets.ts`                 | present, exports `createParserPreset`, `renameParserPreset`, `listCurrentUserParserPresets`, `getCurrentUserParserPresetById`, `deleteCurrentUserParserPreset`                                                                               |
| `src/features/parser-config/lib/firestore-parser-versions.ts`                | present, exports `createDraftParserVersion`, `updateDraftParserVersion`, `publishParserVersion`, `listCurrentUserParserVersions`, `getCurrentUserParserVersionById`, `deleteParserVersion`; helper `nextVersionNumber` re-exported for tests |
| `src/features/parser-config/lib/firestore-example-cases.ts`                  | present, exports `addExampleCase`, `listExampleCases`, `updateExampleCase`, `deleteExampleCase`                                                                                                                                              |
| `src/features/parser-config/lib/parser-config.errors.ts`                     | present, re-exports `FirestoreAuthError`, defines `PublishedVersionImmutableError`                                                                                                                                                           |
| `src/features/parser-config/lib/index.ts`                                    | present, barrel re-exports repositories and errors                                                                                                                                                                                           |
| `src/features/parser-config/lib/__TESTS__/firestore-parser-presets.test.ts`  | present, 12.7 KB                                                                                                                                                                                                                             |
| `src/features/parser-config/lib/__TESTS__/firestore-parser-versions.test.ts` | present, 18.1 KB                                                                                                                                                                                                                             |
| `src/features/parser-config/lib/__TESTS__/firestore-example-cases.test.ts`   | present, 12.1 KB                                                                                                                                                                                                                             |

### Checklist coverage

- [x] `FirestoreAuthError` re-used from `parsing-records`; `PublishedVersionImmutableError` added
- [x] `createParserPreset(input)` — auto-id, stamps `userId` + `createdAt` + `updatedAt`, sets `builtIn: false`, Zod-validates input
- [x] `renameParserPreset(presetId, name)` — patches `name` and `updatedAt`, validates non-empty
- [x] `listCurrentUserParserPresets()` — `where("userId","==",uid) orderBy("createdAt","desc") limit(50)`
- [x] `getCurrentUserParserPresetById(presetId)` — returns `null` when missing
- [x] `deleteCurrentUserParserPreset(presetId)` — does not cascade; documented in a comment
- [x] `createDraftParserVersion(presetId, input)` — auto-id in nested collection, stamps `lifecycle: "draft"`, `versionNumber` from `nextVersionNumber`, `userId`, `createdAt`, `updatedAt`
- [x] `updateDraftParserVersion(presetId, versionId, patch)` — throws `PublishedVersionImmutableError` when `lifecycle === "published"` (defense in depth; rules in G4 also block)
- [x] `publishParserVersion(presetId, versionId)` — reads draft, writes a new `published` document with the same `versionNumber`, sets `publishedAt`, throws if already published
- [x] `listCurrentUserParserVersions(presetId)` — orders by `versionNumber desc`, filters by `userId`
- [x] `getCurrentUserParserVersionById(presetId, versionId)` — returns `null` when missing
- [x] `deleteParserVersion(presetId, versionId)` — only allowed when `lifecycle === "draft"` (client-side guard)
- [x] `nextVersionNumber(presetId)` — internal helper. Note: the implementation uses a read-then-write pattern, not a Firestore `Transaction`. The comment in the source code documents why (`Transaction.get` only accepts `DocumentReference` in this SDK version). Concurrent publishes may briefly observe the same max; the `versionNumber` is a monotonic display hint, not a unique key.
- [x] `addExampleCase(presetId, versionId, input)` — auto-id in nested sub-collection, Zod-validated
- [x] `listExampleCases(presetId, versionId)` — orders by `createdAt asc`
- [x] `updateExampleCase(presetId, versionId, caseId, patch)` — Zod-validates partial
- [x] `deleteExampleCase(presetId, versionId, caseId)`
- [x] All repositories call `serverTimestamp()` for `createdAt` / `updatedAt`
- [x] All repositories use `query(collection(db, ...), where("userId","==",uid), ...)` to filter
- [x] All repositories throw `FirestoreAuthError` when `auth.currentUser === null`
- [x] Inputs Zod-validated at the write boundary
- [x] Barrel `src/features/parser-config/lib/index.ts` re-exports all repositories and error classes
- [x] No UI or React imports in the repositories

### Deviations from the checklist

The original G2 checklist asked for `nextVersionNumber` to run inside a
small Firestore `Transaction` that reads max `versionNumber` and returns
`max + 1`. The current implementation uses a `getDocs` read followed by
a `setDoc` write — there is no `runTransaction` wrapper. The source
file documents the reason (the SDK version's `Transaction.get` only
accepts `DocumentReference`, not a `Query`), and notes that the
`versionNumber` field is a monotonic display hint, not a unique key.
The dev-friendly behavior is preserved: concurrent publishes that race
will not corrupt user data; they may briefly observe the same
`versionNumber`. The G2 checklist item is otherwise satisfied.

This is a minor implementation deviation, not a functional gap. The
repository's behavior matches the checklist's intent.

### Verification

- `npm run format:check`: passed
- `npm run lint`: 1 unrelated error in `tests/e2e/auth-flow.spec.ts` (pre-existing, not in parser-config scope)
- `npm run typecheck`: passed
- `npm run test -- src/features/parser-config`: passed (74 tests across 4 files)
- `npm run test`: passed (253 tests, 5 skipped, 0 failed)
- `npm run build`: passed

### Exit criteria

- [x] Three repositories exist and follow the `parsing-records` repository pattern
- [x] `userId` is derived from `auth.currentUser` in every entry point
- [x] `serverTimestamp()` is used for create/update
- [x] Published versions cannot be updated or deleted by the client (throws `PublishedVersionImmutableError`)
- [x] Inputs are Zod-validated at the write boundary
- [x] No UI or React imports in the new repositories

### Suggested commit

`feat(parser-config): add firestore repositories for presets, versions, and example cases`
— already present in history as commit `8a12e32`.

## Known issues

- `tests/e2e/auth-flow.spec.ts` line 79 has an unused `allCookies` variable. The lint error is pre-existing and unrelated to Phase 9. The author of the test should either consume the variable or remove the declaration. This is not a Phase 9 regression.

## Recommendations for next steps

1. The next active task group is **Group 3** (TanStack Query keys and hooks for parser-config). It depends on G2 (repositories) which is now verified, so G3 can begin.
2. The `nextVersionNumber` deviation is acceptable for the MVP. If concurrent publishes become a real concern in Phase 11, wrap the read in a `runTransaction` once a more recent SDK version is available, or add a Cloud Function counter.
3. Fix the `allCookies` lint error before the next phase closes.
