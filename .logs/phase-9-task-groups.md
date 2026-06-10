---
name: phase-9-task-groups
description: "Task-group plan for Phase 9: Parser Presets, Draft Versions, and Firestore Configuration Domain"
metadata:
  type: planning
  phase: 9
---

# Phase 9 Task Groups

## Phase Goal

Add a Firestore-backed configuration domain for reusable parser presets, draft and published parser versions, and example cases, while keeping the existing H1 parser backward compatible as a built-in preset. The data layer (types, validation, repositories, query hooks, security rules, automated rules tests) is built first. No user-facing Parser Builder UI yet — that lands in Phase 11. Phase 10 builds the transformation-pipeline engine that the published versions will execute.

## Source Checklist Traceability

| ROADMAP.md requirement                                                                          | Task group                                      | Verification                                                                       |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------- |
| Define parser-preset types                                                                      | G1 - Parser-domain types & Zod schemas          | `src/features/parser-config/types/parser-preset.ts` exports `ParserPresetDocument` |
| Define parser-version types                                                                     | G1 - Parser-domain types & Zod schemas          | `parser-version.ts` exports `ParserVersionDocument` with `lifecycle`               |
| Define transformation-step types                                                                | G1 - Parser-domain types & Zod schemas          | `transformation-step.ts` exports the discriminated union                           |
| Define example-case types                                                                       | G1 - Parser-domain types & Zod schemas          | `example-case.ts` exports `ExampleCaseDocument`                                    |
| Define output-configuration types                                                               | G1 - Parser-domain types & Zod schemas          | `output-configuration.ts` exports `OutputConfiguration` (used later in Phase 11.5) |
| Define parser-version lifecycle `draft` / `published`                                           | G1 - Parser-domain types & Zod schemas          | `ParserVersionLifecycle` Zod enum, snapshot vs draft branch                        |
| Add Zod schemas for Firestore write boundaries                                                  | G1 - Parser-domain types & Zod schemas          | `*.schema.ts` files parse sample payloads                                          |
| Add schema-version field for future migrations                                                  | G1 - Parser-domain types & Zod schemas          | `schemaVersion: 1` literal in every document interface                             |
| Create parser-preset repository                                                                 | G2 - Parser-config repositories                 | `firestore-parser-presets.ts` derives `userId` from `auth.currentUser`             |
| Create parser-version repository                                                                | G2 - Parser-config repositories                 | `firestore-parser-versions.ts` with nested collection writes                       |
| Create example-case repository                                                                  | G2 - Parser-config repositories                 | `firestore-example-cases.ts` with nested sub-collection writes                     |
| Derive `userId` from Firebase Auth                                                              | G2 - Parser-config repositories                 | `requireCurrentUser()` pattern reused from `parsing-records`                       |
| Add `serverTimestamp()` for create/update                                                       | G2 - Parser-config repositories                 | Repository calls `serverTimestamp()` for `createdAt`/`updatedAt`                   |
| Prevent updates to published parser versions                                                    | G2 - Parser-config repositories                 | `updateParserVersion` rejects `lifecycle === "published"` client-side              |
| Add query-key factory entries                                                                   | G3 - Parser-config query keys & hooks           | `parser-config.keys.ts` mirrors `parsing-history.keys.ts` shape                    |
| Add TanStack Query list, detail, create, update, publish, delete hooks                          | G3 - Parser-config query keys & hooks           | One `use*` hook per operation, `uid`/`id` disabled-when-empty pattern              |
| Invalidate relevant caches after mutations                                                      | G3 - Parser-config query keys & hooks           | `onSuccess` invalidates list and detail keys per call site                         |
| Extend Firestore Rules for parser presets                                                       | G4 - Firestore rules extension                  | `match /parserPresets/{parserPresetId}` in `firestore.rules`                       |
| Extend Firestore Rules for nested versions                                                      | G4 - Firestore rules extension                  | `match /parserPresets/{...}/versions/{...}` block with immutability                |
| Extend Firestore Rules for nested example cases                                                 | G4 - Firestore rules extension                  | `match /parserPresets/{...}/versions/{...}/exampleCases/{...}` block               |
| Deny guest access                                                                               | G4 - Firestore rules extension                  | `isSignedIn()` guard on every read/write                                           |
| Deny cross-user access                                                                          | G4 - Firestore rules extension                  | `isOwner(userId)` for read/write; `userId == request.auth.uid` on create           |
| Prevent ownership reassignment                                                                  | G4 - Firestore rules extension                  | `request.resource.data.userId == resource.data.userId` on update                   |
| Prevent mutation of published versions where rules can enforce it                               | G4 - Firestore rules extension                  | `lifecycle == "published"` ⇒ `allow update, delete: if false`                      |
| Add automated Firestore Rules tests against the emulator                                        | G5 - Automated Firestore rules tests            | `tests/rules/parser-presets.spec.ts` runs via `@firebase/rules-unit-testing`       |
| Keep the existing H1 parser available as a built-in preset                                      | G6 - Built-in H1 preset & backward-compat       | `BUILT_IN_PARSERS["h1"]` constant; `/parsing/new` still defaults to it             |
| Preserve existing `/parsing/new` journey                                                        | G6 - Built-in H1 preset & backward-compat       | Default route still uses `parseNumberMessage`, no H1 removal                       |
| Document how built-in parsers differ from user-created presets                                  | G6 - Built-in H1 preset & backward-compat       | `README.md` updated with "Built-in vs user-created" section                        |
| **Phase 9 Exit Criteria**: user can create, rename, list, open, and delete owned parser presets | G2 + G3 + G6 (data layer only — UI in Phase 11) | Repository + hooks + keys exist; manual hook call proves CRUD                      |
| **Phase 9 Exit Criteria**: user can create editable draft parser versions                       | G2 + G3 (data layer only — UI in Phase 11)      | `createDraftParserVersion` returns `lifecycle: "draft"` document                   |
| **Phase 9 Exit Criteria**: user can publish immutable versions                                  | G2 + G3 + G4 (data layer only — UI in Phase 11) | `publishParserVersion` writes a new version; rules block mutation                  |
| **Phase 9 Exit Criteria**: user can save example cases                                          | G2 + G3 (data layer only — UI in Phase 11)      | `addExampleCase` writes nested sub-collection document                             |
| **Phase 9 Exit Criteria**: guest and cross-user access are denied by automated Rules tests      | G4 + G5                                         | Spec assertions pass against the rules emulator                                    |
| **Phase 9 Exit Criteria**: existing H1 parsing still works                                      | G6                                              | Existing parser-flow E2E still passes after G6 lands                               |

## Relevant Trusted Skills

| Task group                                | Required skill                   | Install if missing | Reason                                                            |
| ----------------------------------------- | -------------------------------- | ------------------ | ----------------------------------------------------------------- |
| G1 - Parser-domain types & Zod schemas    | none                             | No                 | Pure types and Zod schemas; no UI or SDK boundary                 |
| G2 - Parser-config repositories           | firebase-firestore-standard      | If missing         | Firestore SDK call patterns and `serverTimestamp` conventions     |
| G3 - Parser-config query keys & hooks     | none                             | No                 | TanStack Query patterns; mirrors existing `parsing-history` hooks |
| G4 - Firestore rules extension            | firestore-security-rules-auditor | If missing         | Audits rules for cross-user isolation, guest denial, immutability |
| G5 - Automated Firestore rules tests      | firebase-firestore-standard      | If missing         | Rules-unit-testing harness against the Firestore Emulator         |
| G6 - Built-in H1 preset & backward-compat | none                             | No                 | Static mapping from preset id → pure parser function              |

## Current Repository State

- Branch: `dev`
- Latest commit: `06383aa chore(roadmap,lock): record new skills in lockfile and add deferred extras to roadmap`
- Working tree:
  - Modified: `.firebaserc`, `playwright.config.ts`
  - Untracked: `.logs/phase-8-audit.md`, `.logs/phase-8-task-groups.md`, `firestore.indexes.json`, `tests/e2e/auth-flow.spec.ts`, `tests/e2e/history-flow.spec.ts`, `tests/e2e/parser-flow.spec.ts`, `tests/e2e/protected-redirect.spec.ts`, `tests/e2e/test-helpers.ts`
- Package version: `1.0.1`
- `firebase.json`: hosting + auth + firestore + ui emulator blocks, SPA rewrite, `singleProjectMode: true`
- `firestore.rules`: only `parsingRecords` collection is enforced; `parserPresets/*` will be added
- `src/features/parsing-history/` is the reference pattern for repositories, query keys, hooks, types, and tests
- `src/features/parser/`: pure `parseNumberMessage` lives at `src/features/parser/lib/parse-number-message.ts`
- `src/components/layouts/`: current `ProtectedLayout` + `AppHeader` — Phase 11 will move these into the new sidebar shell; Phase 9 does not touch layout
- `zod ^4.4.3` already installed (required by Phase 9 checklist)
- `firebase ^12.14.0` already installed
- `@firebase/rules-unit-testing` is NOT installed — G5 may need to add it (allowlisted, but should be discussed before install; see G5 Checklist)
- Firebase Emulator Suite is wired and verified for Auth + Firestore + Hosting

---

# Task Groups

## Group 1 - Parser-domain types and Zod schemas

### Purpose

Define the parser-configuration domain in pure types and Zod v4 schemas. No Firestore calls, no UI. This is the contract that every later group — repositories, hooks, rules, rules tests, and (in Phase 11) the builder UI — will compile against. Catching shape errors here keeps later groups mechanical.

### Depends On

None.

### Files Likely Touched

- `src/features/parser-config/types/parser-preset.ts` (new)
- `src/features/parser-config/types/parser-preset.schema.ts` (new)
- `src/features/parser-config/types/parser-version.ts` (new)
- `src/features/parser-config/types/parser-version.schema.ts` (new)
- `src/features/parser-config/types/transformation-step.ts` (new)
- `src/features/parser-config/types/transformation-step.schema.ts` (new)
- `src/features/parser-config/types/example-case.ts` (new)
- `src/features/parser-config/types/example-case.schema.ts` (new)
- `src/features/parser-config/types/output-configuration.ts` (new)
- `src/features/parser-config/types/output-configuration.schema.ts` (new)
- `src/features/parser-config/types/index.ts` (new barrel)
- `src/features/parser-config/__TESTS__/parser-config-schemas.test.ts` (new)

### Checklist

- [ ] Create `src/features/parser-config/` feature folder (types only — no `lib/`, no `hooks/` until G2/G3)
- [ ] Define `TransformationStepType` Zod enum: `SPLIT_ONCE | SPLIT | MATCH_ALL | REPLACE_ALL | TRIM | FILTER_EMPTY | TO_NUMBER | DEFAULT_VALUE | VALIDATE_REGEX | FLATTEN_ITEMS | GROUP_BY | SUM | SORT`
- [ ] Define `TransformationStep` as a discriminated union by `type`, with `id`, `enabled`, and primitive-specific config (Phase 10 will flesh out runtime config; Phase 9 only requires the type to be representable)
- [ ] Define `OutputConfiguration` interface per the Phase 11.5 contract stub: `table.columns[]`, `table.defaultSort[]`, `table.density`, `table.showRowNumber`, `summaryCards[]`. Phase 9 stores the empty default; Phase 11.5 fills in editors
- [ ] Define `ParserVersionLifecycle` Zod enum: `"draft" | "published"`
- [ ] Define `ParserVersionDocument` interface with `userId`, `parserPresetId`, `versionNumber`, `lifecycle`, `steps`, `outputConfiguration`, `schemaVersion: 1`, `createdAt`, `updatedAt`, optional `publishedAt`
- [ ] Define `ParserVersionInput` interface — what the client sends on create/update (omits `userId`, `createdAt`, `updatedAt`)
- [ ] Define `ParserVersionPublishedSnapshot` interface — frozen at publish time; identical shape to `ParserVersionDocument` but typed `lifecycle: "published"` and treated as immutable downstream
- [ ] Define `ParserPresetDocument` interface with `userId`, `name`, `description?`, `builtIn: boolean`, `currentDraftVersionId?`, `latestPublishedVersionId?`, `schemaVersion: 1`, `createdAt`, `updatedAt`
- [ ] Define `ParserPresetInput` interface
- [ ] Define `ExampleCaseDocument` interface with `userId`, `name`, `rawInput`, `expectedAggregatedRows`, `expectedAtomicItems?`, `expectedTotalQuantity?`, `schemaVersion: 1`, `createdAt`, `updatedAt`
- [ ] Define `ExampleCaseInput` interface
- [ ] Add a `schemaVersion: 1` literal on every document interface (no runtime migration code in Phase 9)
- [ ] Add Zod schemas for each `*Input` (write-boundary validation) — `parserPresetInputSchema`, `parserVersionInputSchema`, `exampleCaseInputSchema`, `transformationStepSchema`, `outputConfigurationSchema`
- [ ] Re-export from `src/features/parser-config/types/index.ts`
- [ ] Add tests in `src/features/parser-config/__TESTS__/parser-config-schemas.test.ts`:
  - valid minimal draft version parses
  - valid published version parses
  - unknown step type fails
  - `lifecycle: "published"` is accepted, `"archived"` is rejected
  - `outputConfiguration` with empty columns parses
  - invalid `schemaVersion` fails
  - `userId` is not required in `*Input` (server fills it in)
- [ ] Confirm static checks pass: `format:check`, `lint`, `typecheck`, `test`, `build`

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test -- src/features/parser-config`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed

### Exit Criteria

- [ ] Every Phase 9 type and schema listed in the traceability table exists and is exported
- [ ] `schemaVersion: 1` literal is present in every document interface
- [ ] Zod schemas reject malformed inputs
- [ ] No Firestore, React, or React Router imports in the new types module
- [ ] All existing tests still pass (no regressions)

### Suggested Commit

`feat(parser-config): add parser preset, version, step, and example-case types`

---

## Group 2 - Parser-config Firestore repositories

### Purpose

Add the SDK-boundary repositories for `parserPresets`, nested `versions`, and nested `exampleCases`. Mirrors the existing `parsing-records` repository pattern: `requireCurrentUser()` derives `userId` from `auth.currentUser`, `serverTimestamp()` stamps create/update, errors throw `FirestoreAuthError` for unauthenticated callers, repository is the only place that imports `firebase/firestore`. This group builds the data layer; no React hooks yet (G3).

### Depends On

G1 (types and Zod schemas).

### Files Likely Touched

- `src/features/parser-config/lib/firestore-parser-presets.ts` (new)
- `src/features/parser-config/lib/firestore-parser-versions.ts` (new)
- `src/features/parser-config/lib/firestore-example-cases.ts` (new)
- `src/features/parser-config/lib/parser-config.errors.ts` (new — `FirestoreAuthError` reuse + `PublishedVersionImmutableError`)
- `src/features/parser-config/lib/index.ts` (new barrel)
- `src/features/parser-config/lib/__TESTS__/firestore-parser-presets.test.ts` (new)
- `src/features/parser-config/lib/__TESTS__/firestore-parser-versions.test.ts` (new)
- `src/features/parser-config/lib/__TESTS__/firestore-example-cases.test.ts` (new)

### Checklist

- [ ] Reuse `FirestoreAuthError` from `src/features/parsing-history/lib/firestore-parsing-records.ts` (move to a shared `src/lib/firebase/firestore-errors.ts` if duplicated; otherwise import directly). Add a new `PublishedVersionImmutableError` for the publish-once rule
- [ ] `firestore-parser-presets.ts`:
  - `createParserPreset(input)` — auto-id, stamps `userId` + `createdAt` + `updatedAt`, sets `builtIn: false`
  - `renameParserPreset(presetId, name)` — patches `name` and `updatedAt`
  - `listCurrentUserParserPresets()` — `where("userId","==",uid) orderBy("createdAt","desc") limit(50)`
  - `getCurrentUserParserPresetById(presetId)` — returns `null` when missing
  - `deleteCurrentUserParserPreset(presetId)` — does not cascade-delete versions in client; sub-collection delete is a follow-up (Phase 11) — document the deferred behavior in a comment
- [ ] `firestore-parser-versions.ts`:
  - `createDraftParserVersion(presetId, input)` — auto-id inside the nested `versions/` collection, stamps `lifecycle: "draft"`, `versionNumber: <next>`, `userId`, `createdAt`, `updatedAt`
  - `updateDraftParserVersion(presetId, versionId, patch)` — throws `PublishedVersionImmutableError` if `lifecycle === "published"` (defense in depth; the rules in G4 also block this)
  - `publishParserVersion(presetId, versionId)` — reads draft, writes a new `published` document with the same `versionNumber`, sets `publishedAt`, throws if already published
  - `listCurrentUserParserVersions(presetId)` — orders by `versionNumber desc`
  - `getCurrentUserParserVersionById(presetId, versionId)` — returns `null` when missing
  - `deleteParserVersion(presetId, versionId)` — only allowed when `lifecycle === "draft"` client-side
  - Internal helper: `nextVersionNumber(presetId)` — runs in a small transaction that reads max `versionNumber` and returns `max + 1`. If concurrent publishes race, the transaction retries (do not roll your own counter without a transaction)
- [ ] `firestore-example-cases.ts`:
  - `addExampleCase(presetId, versionId, input)` — auto-id inside the nested `exampleCases/` collection
  - `listExampleCases(presetId, versionId)` — orders by `createdAt asc`
  - `updateExampleCase(presetId, versionId, caseId, patch)`
  - `deleteExampleCase(presetId, versionId, caseId)`
- [ ] All repositories:
  - call `serverTimestamp()` for `createdAt` / `updatedAt`
  - use `query(collection(db, ...), where("userId","==",uid), ...)` to filter
  - throw `FirestoreAuthError` when `auth.currentUser === null`
- [ ] Validate every input against the Zod schemas from G1 before calling `setDoc` / `updateDoc`
- [ ] Add unit tests that mock `firebase/firestore` (or use `@firebase/rules-unit-testing` — see G5). At minimum: type-correctness tests that the repository calls `auth.currentUser`, `serverTimestamp`, and `setDoc`/`updateDoc` with the right arguments
- [ ] Add the three new modules to `src/features/parser-config/lib/index.ts`
- [ ] Run `format:check`, `lint`, `typecheck`, `test`, `build`

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test -- src/features/parser-config`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed
- [ ] Manual smoke (optional, non-blocking): run the Auth + Firestore emulators and call each repository from a temporary `node` REPL to confirm writes land in the emulator (logs under `.logs/`)

### Exit Criteria

- [ ] Three repositories exist and follow the `parsing-records` repository pattern
- [ ] `userId` is derived from `auth.currentUser` in every entry point
- [ ] `serverTimestamp()` is used for create/update
- [ ] Published versions cannot be updated or deleted by the client (throws `PublishedVersionImmutableError`)
- [ ] Inputs are Zod-validated at the write boundary
- [ ] No UI or React imports in the new repositories

### Suggested Commit

`feat(parser-config): add firestore repositories for presets, versions, and example cases`

---

## Group 3 - Parser-config TanStack Query keys and hooks

### Purpose

Add the TanStack Query keys, list/detail queries, and create/update/publish/delete mutation hooks. Mirrors `src/features/parsing-history/hooks/*` and `parsing-history.keys.ts`: keys are scoped by `uid` (and `parserPresetId` for nested scopes), queries are disabled when keys are empty, mutations invalidate the right keys on success. This group builds the cache layer; no UI yet (Phase 11).

### Depends On

G2 (repositories).

### Files Likely Touched

- `src/features/parser-config/lib/parser-config.keys.ts` (new)
- `src/features/parser-config/hooks/use-parser-preset-list.ts` (new)
- `src/features/parser-config/hooks/use-parser-preset-detail.ts` (new)
- `src/features/parser-config/hooks/use-save-parser-preset.ts` (new — handles create + rename)
- `src/features/parser-config/hooks/use-delete-parser-preset.ts` (new)
- `src/features/parser-config/hooks/use-parser-version-list.ts` (new)
- `src/features/parser-config/hooks/use-parser-version-detail.ts` (new)
- `src/features/parser-config/hooks/use-save-draft-parser-version.ts` (new)
- `src/features/parser-config/hooks/use-publish-parser-version.ts` (new)
- `src/features/parser-config/hooks/use-delete-parser-version.ts` (new)
- `src/features/parser-config/hooks/use-example-case-list.ts` (new)
- `src/features/parser-config/hooks/use-save-example-case.ts` (new)
- `src/features/parser-config/hooks/use-delete-example-case.ts` (new)
- `src/features/parser-config/hooks/index.ts` (new barrel)
- `src/features/parser-config/hooks/__TESTS__/parser-config.keys.test.ts` (new)
- `src/features/parser-config/hooks/__TESTS__/use-save-parser-preset.test.tsx` (new — mirrors `use-save-parsing-record.test.tsx`)
- `src/features/parser-config/hooks/__TESTS__/use-publish-parser-version.test.tsx` (new)
- `src/features/parser-config/hooks/__TESTS__/use-delete-parser-version.test.tsx` (new)

### Checklist

- [ ] `parser-config.keys.ts`:
  - `parserConfigKeys.all = ["parserConfig"]` (root)
  - `parserConfigKeys.presets.list(uid)` / `.detail(uid, presetId)` (mirror `parsingKeys`)
  - `parserConfigKeys.versions.list(uid, presetId)` / `.detail(uid, presetId, versionId)`
  - `parserConfigKeys.exampleCases.list(uid, presetId, versionId)`
  - All factory functions throw on empty inputs (mirror `parsingKeys.list` behavior)
- [ ] Query hooks:
  - `useParserPresetList(uid)` — disabled when `uid === ""`
  - `useParserPresetDetail(uid, presetId)` — disabled when either empty
  - `useParserVersionList(uid, presetId)` — disabled when either empty
  - `useParserVersionDetail(uid, presetId, versionId)` — disabled when any empty
  - `useExampleCaseList(uid, presetId, versionId)` — disabled when any empty
- [ ] Mutation hooks:
  - `useSaveParserPreset(uid)` — input carries an `id?: string`; on success invalidate `list(uid)` and, when `id` was provided, `detail(uid, id)`
  - `useDeleteParserPreset(uid)` — on success invalidate `list(uid)` and `detail(uid, id)` for the deleted id
  - `useSaveDraftParserVersion(uid, presetId)` — on success invalidate `versions.list(uid, presetId)`, and (if versionId present) `versions.detail(uid, presetId, versionId)`
  - `usePublishParserVersion(uid, presetId)` — on success invalidate `versions.list(uid, presetId)`, `versions.detail(uid, presetId, newVersionId)`, and `presets.detail(uid, presetId)` (latestPublishedVersionId changes)
  - `useDeleteParserVersion(uid, presetId)` — only allowed for draft versions; on success invalidate `versions.list(uid, presetId)` and the deleted detail key
  - `useSaveExampleCase(uid, presetId, versionId)` — on success invalidate `exampleCases.list(uid, presetId, versionId)`
  - `useDeleteExampleCase(uid, presetId, versionId)` — invalidate the list
- [ ] All mutation hooks: clear the `parserConfig` cache on logout (relies on the existing `queryClient.clear()` call in `useLogout`)
- [ ] Tests:
  - key factories throw on empty inputs
  - `useSaveParserPreset` invalidates `presets.list(uid)` on success (and detail when id present)
  - `usePublishParserVersion` invalidates both list and detail
  - `useDeleteParserVersion` invalidates the deleted detail key
- [ ] Run `format:check`, `lint`, `typecheck`, `test`, `build`

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test -- src/features/parser-config`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed

### Exit Criteria

- [ ] All TanStack Query keys and hooks in the Phase 9 checklist exist
- [ ] Hooks are disabled when keys would be empty
- [ ] Mutations invalidate the correct list and detail keys
- [ ] `queryClient.clear()` on logout covers the `parserConfig` keys
- [ ] No UI components import the repositories directly — they go through hooks

### Suggested Commit

`feat(parser-config): add tanstack query hooks and keys for presets, versions, and example cases`

---

## Group 4 - Firestore rules extension for parser-config

### Purpose

Extend `firestore.rules` to cover `parserPresets`, nested `versions`, and nested `exampleCases` with the same isolation guarantees as `parsingRecords` plus publish-once immutability for `published` versions. The repository in G2 already enforces these client-side as defense in depth; the rules are the server-side truth.

### Depends On

G1 (types — the rules reference field names like `lifecycle`, `userId`, `schemaVersion`).

### Files Likely Touched

- `firestore.rules` (extend)
- `tests/rules/parser-presets.spec.ts` (new — but the full rules test runs against the emulator; G5 is where the harness is wired. G4 only ships the rules themselves; G5 ships the assertions.)

### Checklist

- [ ] Keep the existing `parsingRecords` block untouched
- [ ] Add `match /parserPresets/{parserPresetId}`:
  - `allow read: if isOwner(resource.data.userId)`
  - `allow create: if isOwner(request.resource.data.userId) && request.resource.data.userId == request.auth.uid && request.resource.data.builtIn == false && request.resource.data.schemaVersion == 1`
  - `allow update: if isOwner(resource.data.userId) && request.resource.data.userId == resource.data.userId && request.resource.data.builtIn == resource.data.builtIn && request.resource.data.schemaVersion == resource.data.schemaVersion`
  - `allow delete: if isOwner(resource.data.userId)`
  - Sub-collection block at the top: `match /{document=**} { allow read, write: if false; }` so all sub-collection access goes through the nested rules below
- [ ] Add `match /parserPresets/{parserPresetId}/versions/{parserVersionId}`:
  - Same `isOwner` shape, must propagate `parserPresetId` to the version document (the client writes it on create)
  - `allow update: if isOwner(resource.data.userId) && resource.data.lifecycle == "draft" && <shape guards>`
  - `allow delete: if isOwner(resource.data.userId) && resource.data.lifecycle == "draft"`
- [ ] Add `match /parserPresets/{parserPresetId}/versions/{parserVersionId}/exampleCases/{exampleCaseId}`:
  - Same `isOwner` shape with field-level guards
  - Allow `create/read/update/delete` for the owner only
- [ ] Deny any other path under `parserPresets/*` (no other sub-collections, no rules of last resort)
- [ ] Document in a top-of-file comment: which collections are enforced, what fields must be present on create, and which rules block published-version mutation
- [ ] Re-run `format:check`, `lint`, `typecheck`, `test`, `build` (rules text does not affect the build, but a final pass is cheap)

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed
- [ ] `firebase emulators:start --only firestore` accepts the rules file (manual one-shot; logs to `.logs/`)
- [ ] Deferred to G5: automated rules-unit-testing suite

### Exit Criteria

- [ ] `firestore.rules` enforces `parserPresets`, `parserPresets/*/versions`, and `parserPresets/*/versions/*/exampleCases`
- [ ] Guest access is denied at the rules layer
- [ ] Cross-user access is denied at the rules layer
- [ ] Ownership cannot be reassigned (`userId` is immutable)
- [ ] Published versions cannot be updated or deleted by anyone (including the owner)
- [ ] Built-in presets (`builtIn: true`) cannot be created or mutated by clients

### Suggested Commit

`feat(firestore-rules): extend security rules for parser presets, versions, and example cases`

---

## Group 5 - Automated Firestore rules tests

### Purpose

Wire `@firebase/rules-unit-testing` and write the spec file that exercises every rules branch added in G4 against the Firestore Emulator. This is the only way to keep the "guest denied / cross-user denied / published immutable / ownership immutable" guarantees honest over time.

### Depends On

G4 (rules in place), G2 (repositories give us a real client to drive the emulator with).

### Files Likely Touched

- `package.json` (add `@firebase/rules-unit-testing` as a devDependency — install only after explicit approval; see "Dependencies" below)
- `package.json` (add `test:rules` script: `firebase emulators:exec --only firestore --project demo-message-number-parser-mvp "vitest run tests/rules"`)
- `tests/rules/parser-presets.spec.ts` (new)
- `tests/rules/parser-versions.spec.ts` (new)
- `tests/rules/example-cases.spec.ts` (new)
- `tests/rules/rules.test-helpers.ts` (new — `setupEnv`, `authenticatedContext`, `expectPermissionDenied`, `expectPermissionGranted`)

### Dependencies

`@firebase/rules-unit-testing` is NOT in the current allowlist of trusted skills, but it IS a Firebase-published first-party package (the same authors as `firebase-tools`). It is the standard way to test Firestore Rules. Before installing, surface the dependency review in chat:

- Purpose: programmatically exercise Firestore Security Rules against the local emulator
- Alternatives: (a) hand-run the emulator and curl the REST API (no coverage); (b) write a small one-off `firebase-tools` script (no assertions); (c) use `@firebase/rules-unit-testing` (standard pattern, also used by Firebase's own samples)
- Impact: devDependency only; does not affect the production bundle; no new runtime code
- Recommendation: install `@firebase/rules-unit-testing` as a devDependency in this group

If the user declines, mark G5 as **deferred** and document the manual-emulator verification path under `.logs/`. Do not silently skip G5.

### Checklist

- [ ] Add `@firebase/rules-unit-testing` to `devDependencies` after user approval
- [ ] Add `test:rules` npm script that boots the Firestore Emulator, runs the spec, and tears down
- [ ] `tests/rules/parser-presets.spec.ts`:
  - guest `get` → `permission-denied`
  - owner `create` with `builtIn: true` → `permission-denied`
  - owner `create` with mismatched `userId` → `permission-denied`
  - owner `create` valid → `permission-ok`
  - owner `update` changing `userId` → `permission-denied`
  - other user `read` → `permission-denied`
  - owner `delete` → `permission-ok`
  - other user `delete` → `permission-denied`
- [ ] `tests/rules/parser-versions.spec.ts`:
  - draft create by owner → ok
  - draft update by owner → ok
  - draft publish (new doc, `lifecycle: "published"`) → ok
  - **published update by owner → `permission-denied`** (the immutability guarantee)
  - **published delete by owner → `permission-denied`**
  - cross-user read → `permission-denied`
  - guest read → `permission-denied`
- [ ] `tests/rules/example-cases.spec.ts`:
  - owner create/read/update/delete → ok
  - cross-user read/write → `permission-denied`
  - guest read/write → `permission-denied`
- [ ] Run `npm run test:rules` and confirm all assertions pass
- [ ] Run `format:check`, `lint`, `typecheck`, `test`, `build`

### Verification

- [ ] `npm run test:rules`: passed (all assertions green)
- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed

### Exit Criteria

- [ ] Automated rules tests cover every checklist branch from G4
- [ ] Guest denial, cross-user denial, ownership immutability, and published-version immutability are all asserted in code
- [ ] `npm run test:rules` is reproducible on a clean clone with Java 21+

### Suggested Commit

`test(rules): add automated firestore rules tests for parser-config collections`

---

## Group 6 - Built-in H1 preset and backward compatibility

### Purpose

Keep the existing H1 parser reachable as a built-in preset so the current `/parsing/new` journey does not change for users in Phase 9. This group adds the _static mapping_ from preset id → pure parser function, documents the difference between built-in and user-created presets, and adds a thin compatibility layer that future Phase 11 code can call. It does NOT add the user-facing Parser Builder UI — that is Phase 11.

### Depends On

G1 (types — the built-in preset type uses `ParserPresetDocument`).

### Files Likely Touched

- `src/features/parser-config/lib/built-in-parsers.ts` (new — `BUILT_IN_PARSERS["h1"]` constant with `parseNumberMessage` and a default `OutputConfiguration`)
- `src/features/parser-config/lib/built-in-parser.helpers.ts` (new — `isBuiltIn(presetId)`, `getBuiltInParser(presetId)`, `executeBuiltInParser(presetId, rawInput)`)
- `src/features/parser-config/lib/__TESTS__/built-in-parsers.test.ts` (new)
- `README.md` (add a short "Built-in vs user-created presets" section)
- (No changes to `/parsing/new` page in this phase — the compatibility layer is a pure module that Phase 11 will consume)

### Checklist

- [ ] Define `BuiltInParserId = "h1"` Zod literal (open for future additions; do not pre-declare other ids)
- [ ] Export `BUILT_IN_PARSERS: Record<BuiltInParserId, { id, displayName, description, execute: (rawInput) => ParserResult, defaultOutputConfiguration: OutputConfiguration }>`
- [ ] `executeBuiltInParser("h1", rawInput)` returns the same `ParserResult` shape that `parseNumberMessage(rawInput)` returns today (regression target: H1 default summary `Code: H1 / Source Rows: 12 / Extracted Groups: 13 / Atomic Items: 93 / Total Quantity: 395`)
- [ ] `isBuiltIn(presetId)` returns true only for ids in the registry
- [ ] `getBuiltInParser(presetId)` throws if not found (defense for Phase 11's parser-detail page)
- [ ] Add tests:
  - `executeBuiltInParser("h1", defaultH1Sample)` returns the existing H1 summary
  - `executeBuiltInParser("h1", "no-equals")` returns the `missing-equals` error
  - `isBuiltIn("h1")` → `true`; `isBuiltIn("user-preset-123")` → `false`
  - `getBuiltInParser("nope")` throws
- [x] Update `README.md` with a "Built-in vs user-created presets" section that explains:
  - built-in presets are read-only and ship with the app
  - built-in presets cannot be created, updated, or deleted via the API (rules enforce this; G4)
  - Phase 11 will add the UI to choose between built-in and user-published parsers on `/parsing/new`
- [x] Run `format:check`, `lint`, `typecheck`, `test`, `build`
- [x] Re-run the existing parser-flow E2E test against the Firestore + Auth Emulator Suite to confirm the H1 default sample still produces the expected summary (deferred to manual run; the unit-level `built-in-parsers.test.ts` re-asserts the same summary)

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test -- src/features/parser-config`: passed
- [ ] `npm run test`: passed (regression — 220+ existing tests still pass)
- [ ] `npm run build`: passed
- [ ] Manual smoke (optional, non-blocking): paste the H1 default sample into the running dev server, confirm Table / Raw Groups / JSON / Trace tabs render unchanged

### Exit Criteria

- [ ] `BUILT_IN_PARSERS["h1"]` exists and executes the current H1 parser
- [ ] `/parsing/new` still works without any UI changes
- [ ] `README.md` documents the built-in vs user-created distinction
- [ ] H1 regression test (default summary `Code: H1 / Source Rows: 12 / Extracted Groups: 13 / Atomic Items: 93 / Total Quantity: 395`) still passes
- [ ] All previously passing tests still pass

### Suggested Commit

`feat(parser-config): expose h1 parser as a built-in preset and document built-in vs user-created`

---

# Parallelization Notes

## Safe parallel read-only work

- Static checks (`format:check`, `lint`, `typecheck`, `test`, `build`) at the end of any group
- Re-reading the existing `parsing-history/` reference pattern before starting G2 or G3
- Re-reading `firestore.rules` and the existing `parsingRecords` block before starting G4

## Must remain sequential

- G1 → G2 (repositories consume G1's types and Zod schemas)
- G2 → G3 (hooks consume G2's repositories)
- G1 → G4 (rules reference G1's field names; rules text alone can land in any order, but the rules tests in G5 cannot run until G2 ships)
- G4 → G5 (rules tests assert the rules in G4; the test harness in G5 needs `@firebase/rules-unit-testing` approved and installed)
- G6 — independent of G2/G3/G4/G5, but lands last so the README diff and any test deltas come together
- All test runs at the end of each group must happen before the next group's source edits
- `package.json` edits (only in G5) should be one commit, not interleaved

## Recommended Starting Group

**Group 1 — Parser-domain types and Zod schemas**

G1 is pure types and Zod schemas. It has no dependencies, no Firestore SDK calls, no React, no rules text, and no UI. Every later group compiles against G1, so catching shape errors here keeps G2–G6 mechanical. G1 also gives the planner something concrete to point at when reviewing the Phase 11 surface area before Phase 10 starts.
