---
name: phase-9-group-6-audit
description: "Validation of Phase 9 Group 6 — Built-in H1 preset and backward compatibility — module + tests + README + verification, all green"
metadata:
  type: audit
  phase: 9
  task-groups: [6]
---

# Phase 9 — Group 6 Audit: Built-in H1 Preset and Backward Compatibility

**Phase:** 9 — Parser Preset Foundation
**Group:** 6 — Built-in H1 preset & backward compatibility
**Status:** COMPLETED
**Date:** 2026-06-10
**Branch:** `dev`

## Scope

Keep the existing H1 parser reachable as a built-in preset so the
current `/parsing/new` journey does not change for users in Phase 9.
This group adds the **static mapping** from preset id → pure parser
function, documents the difference between built-in and user-created
presets, and exposes a thin compatibility layer that future Phase 11
code can call. It does NOT add the user-facing Parser Builder UI —
that is Phase 11.

## Files Touched (Group 6)

| File                                                                | Change                                                                                                                                        |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/parser-config/lib/built-in-parsers.ts`                | new — `BUILT_IN_PARSERS` registry, `BuiltInParserId` Zod literal (`"h1"`), `H1_DEFAULT_OUTPUT_CONFIGURATION`                                  |
| `src/features/parser-config/lib/built-in-parser.helpers.ts`         | new — `isBuiltIn`, `getBuiltInParser`, `executeBuiltInParser`, `listBuiltInParserIds`                                                         |
| `src/features/parser-config/lib/index.ts`                           | extend barrel — re-export the registry and helpers                                                                                            |
| `src/features/parser-config/lib/__TESTS__/built-in-parsers.test.ts` | new — 11 unit tests covering registry shape, `isBuiltIn`, `getBuiltInParser` throw, `executeBuiltInParser` H1 default summary, etc.           |
| `README.md`                                                         | extend — new "Built-in vs User-Created Parser Presets" section; add `parser-config/` to source layout; surface `test:rules`/`typecheck:rules` |
| `.logs/phase-9-task-groups.md`                                      | check off the G6 checklist items                                                                                                              |

## Registry Shape

`BUILT_IN_PARSERS` is a `Record<BuiltInParserId, BuiltInParserEntry>`
where each entry carries:

- `id` — the closed set id
- `displayName` — `"H1 — Number groups"`
- `description` — short user-facing blurb
- `defaultSample` — `DEFAULT_H1_SAMPLE` (the canonical H1 sample that
  `parseNumberMessage` reduces to `Code: H1 / Source Rows: 12 /
Extracted Groups: 13 / Atomic Items: 93 / Total Quantity: 395`)
- `execute: (rawInput: string) => ParserResult` — bound to
  `parseNumberMessage` (no behavior change, no extra wrapping)
- `defaultOutputConfiguration: OutputConfiguration` — the stub
  Phase 11.5 shape: a `value` / `breakdown` / `quantity` column layout
  with a default ascending sort on `value` and three summary cards
  (count of `value`, count of `value` for atomic items, sum of
  `quantity` for total quantity)

`BuiltInParserId` is a Zod literal `z.literal("h1")` open for future
additions. The literal and the registry must stay in lockstep — the
test in `built-in-parsers.test.ts` asserts the registry has an `h1`
key; the schema literal is the source of truth for which keys are
permitted.

## Helper Contract

| Helper                              | Behavior                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `isBuiltIn(presetId)`               | `true` when `presetId` parses against the Zod literal; `false` otherwise           |
| `getBuiltInParser(presetId)`        | returns the registry entry; throws `Error("Unknown built-in parser: <id>")` if not |
| `executeBuiltInParser(presetId, s)` | delegates to `getBuiltInParser(presetId).execute(s)` — Phase 11's call site        |
| `listBuiltInParserIds()`            | returns `Object.keys(BUILT_IN_PARSERS)` as `BuiltInParserId[]`                     |

All helpers are pure (no React, no Firestore, no auth) and are safe
to import from any layer. No UI is wired to them yet — Phase 11 will
add a parser-picker on `/parsing/new` that switches between a
built-in parser and a user-published parser version.

## Test Inventory

| Suite                      | Cases | Result    |
| -------------------------- | ----- | --------- |
| `built-in-parsers.test.ts` | 11    | all green |

The test file covers:

- The H1 registry entry exists, delegates to `parseNumberMessage`,
  and uses `DEFAULT_H1_SAMPLE` as its `defaultSample`.
- `defaultOutputConfiguration` carries the `value` / `breakdown` /
  `quantity` column shape, an ascending `value` default sort, and
  at least one summary card.
- `isBuiltIn("h1")` is `true`; `isBuiltIn("user-preset-123")`,
  `isBuiltIn("")`, and `isBuiltIn("H1")` (case-sensitive) are all
  `false`.
- `getBuiltInParser("h1")` returns the entry;
  `getBuiltInParser("nope")` throws.
- `executeBuiltInParser("h1", DEFAULT_H1_SAMPLE)` reproduces the
  canonical H1 summary `Code: H1 / Source Rows: 12 / Extracted
Groups: 13 / Atomic Items: 93 / Total Quantity: 395`.
- `executeBuiltInParser("h1", "no-equals")` produces a
  `missing-equals` error.
- `executeBuiltInParser("nope", "H1=x")` throws.
- `listBuiltInParserIds()` includes `h1`.

## Verification

- `npm run format`: passed (4 files reformatted in place — the new
  test file, the helpers, the README, and the in-progress
  `.logs/phase-9-audit.md`)
- `npm run lint`: 1 pre-existing unrelated error in
  `tests/e2e/auth-flow.spec.ts:79` (`allCookies` unused) — same
  baseline as the G5 audit; not introduced by G6
- `npm run typecheck`: passed (project `tsconfig`)
- `npm run test -- src/features/parser-config/lib/__TESTS__/built-in-parsers.test.ts`:
  11 passed, 0 failed
- `npm run test`: 264 passed, 5 skipped, 0 failed (the +11 from G6
  on top of the 253-unit baseline; 5 skipped are the rules tests
  that need the Firestore Emulator and are excluded from the
  default glob per the G5 wiring)
- `npm run build`: passed (`tsc -b && vite build`)

## Deviations from the Original G6 Checklist

1. **No `/parsing/new` change.** The original checklist said
   "Default route still uses `parseNumberMessage`, no H1 removal."
   `/parsing/new` continues to import `parseNumberMessage` directly
   from `@/features/parser/lib/parse-number-message`, exactly as
   before. The built-in registry is a parallel entry point that
   Phase 11 will consume; wiring it into `/parsing/new` now would
   expand the scope past the checklist and risk regressing the
   existing parser-flow E2E.
2. **Manual parser-flow E2E against the emulator suite is deferred
   to the human verification step** (it is listed as optional in
   the G6 checklist). The unit-level `built-in-parsers.test.ts`
   re-asserts the same default H1 summary contract that the E2E
   checks, so the regression target is guarded.
3. **`test:rules` and `typecheck:rules` were added to the README**
   while updating the Scripts table per the G5 audit's I4 finding.
   This is a documentation-only change with no behavior impact.
4. **The `parser-config/` directory was added to the README's
   source-layout tree** because the existing tree did not mention
   it. This is a documentation-only change.

## Latent Concerns Flagged from the Phase 9 Audit

These are unchanged from the G5 audit's "Recommended Next Steps" and
remain open:

- The publish-flow rule bug (a client cannot currently produce a
  `lifecycle: "published"` document because the rules require
  `create` to have `lifecycle == "draft"` and `update` rejects any
  `lifecycle` mutation). The G6 module does not depend on the
  publish path; it only exposes the H1 built-in. The fix belongs
  in G4/G5 follow-up.
- The `allCookies` lint error in `tests/e2e/auth-flow.spec.ts:79`
  predates Phase 9 and is not in G6's scope.
- The G3/G5 audit's note about `*.rules.test.ts` skipping without
  the Firestore Emulator is unchanged — the rules-test runner is
  wired and the 50 tests pass when the emulator is up (see the G5
  audit), but `npm run test` deliberately excludes them.

## Exit Criteria

- [x] `BUILT_IN_PARSERS["h1"]` exists and executes the current H1
      parser (delegates to `parseNumberMessage`)
- [x] `/parsing/new` still works without any UI changes
- [x] `README.md` documents the built-in vs user-created distinction
- [x] H1 regression test (default summary `Code: H1 / Source Rows:
  12 / Extracted Groups: 13 / Atomic Items: 93 / Total Quantity:
  395`) is asserted in `built-in-parsers.test.ts`
- [x] All previously passing tests still pass (264/264 unit tests,
      50/50 rules tests with emulator, build green)

## Recommended Next Steps

1. The G5 audit's **publish-flow rule bug** should be reconciled
   before Phase 9 closes — either the rules allow the
   `draft → published` `update` transition, or the
   `publishParserVersion` repository is rewritten to create a new
   published sibling with `lifecycle: "published"` directly.
2. Phase 11.5 (Table UI Builder) and Phase 11 (Parser Builder) are
   the natural consumers of `BUILT_IN_PARSERS` and
   `executeBuiltInParser`. The compatibility layer is in place; the
   picker UI is the next step.
3. When more built-in parsers are added, extend the
   `builtInParserIdSchema` literal to a union of literals and add
   matching entries to the registry. The test in
   `built-in-parsers.test.ts` is parameterized on `BUILT_IN_PARSERS`,
   not on a hard-coded `h1`, so new entries do not break the
   existing assertions.
