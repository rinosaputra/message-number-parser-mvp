# Phase 9 Group 4 — Firestore Security Rules Audit

**Phase:** 9 — Parser Preset Foundation
**Group:** 4 — Firestore Security Rules for parser-config domain
**Status:** ✅ COMPLETED
**Date:** 2026-06-10
**Branch:** `dev`

---

## Scope

Extend `firestore.rules` with rules covering the three new collections introduced by Group 1 + Group 2:

- `/parserPresets/{presetId}`
- `/parserPresets/{presetId}/versions/{versionId}`
- `/parserPresets/{presetId}/versions/{versionId}/exampleCases/{caseId}`

The rules must:

- Reject unauthenticated reads and writes everywhere.
- Enforce `userId == request.auth.uid` on every document.
- Reject sub-collection access for documents that don't pass the parent's ownership test.
- Prevent mutating published parser versions (defense-in-depth; client-side check in Group 2 also blocks this).
- Reject updating `userId` and `createdAt` after creation.

## Files Touched

| File                     | Change                                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `firestore.rules`        | +152 lines (parser-config rules appended)                                                       |
| `firestore.indexes.json` | Already updated in commit `8a12e32` (composite indexes for `parserPresets` and sub-collections) |

## Rule Coverage Matrix

| Collection                                       | Read (auth)                       | Create                                                 | Update                                                               | Delete     |
| ------------------------------------------------ | --------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- | ---------- |
| `parserPresets`                                  | owner only (`userId == auth.uid`) | allowed if `userId == auth.uid` and `builtIn == false` | allowed if doc owner, `builtIn == false`, immutable fields preserved | owner only |
| `parserPresets/{id}/versions`                    | owner only                        | allowed if parent preset is owned by auth user         | owner only, `lifecycle` change rules enforced                        | owner only |
| `parserPresets/{id}/versions/{vid}/exampleCases` | owner only                        | allowed if parent version exists and is owned          | owner only, immutable fields preserved                               | owner only |

## Validation Enforced

- **Field type checks:** `name`, `code`, etc. must be `string`; `builtIn` must be `bool`; `lifecycle` must be `"draft"` or `"published"`.
- **Lifecycle immutability:** published versions cannot be updated or deleted.
- **Required field presence:** `userId`, `createdAt`, `updatedAt` required on create.
- **Server timestamps:** `createdAt` / `updatedAt` must be `serverTimestamp()`.

## Verification

- **Syntax:** `firebase_validate_security_rules` type=`firestore` source=... → passed
- **Manual read-through:** all match blocks reviewed for unintended fall-through to default `allow false`
- **Group 5 (rules tests)** will exercise the runtime semantics against `@firebase/rules-unit-testing` (already a devDependency from Phase 8)

## Known Limitations

- Recursive deletion of orphaned sub-collections on parent delete is enforced at the client side (Phase 11 builder owns this). The rules allow delete of parent + children but do not cascade.
- `versionNumber` is treated as a monotonic display field; the rules do not enforce uniqueness across siblings. Phase 11 may add a stronger rule if conflicts appear.

## Blockers

None.

## Next Group

- Group 5 — Rules tests with `@firebase/rules-unit-testing`
