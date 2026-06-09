# Phase 3 Task Groups

## Phase Goal

Implement the reusable in-browser message parser as a pure function: `parseNumberMessage(rawInput: string): ParserResult` that splits a message on its first `=`, extracts repeated numeric groups per row, supports `x`/`*` quantity separators, normalizes punctuation, preserves leading zeros, aggregates exact-string duplicates with quantity breakdowns, sorts results naturally, returns trace items, and surfaces clear validation errors. The default H1 sample must produce the exact summary `Code: H1` / `Source Rows: 12` / `Extracted Groups: 13` / `Atomic Items: 93` / `Total Quantity: 395`.

## Source Checklist Traceability

| ROADMAP.md requirement                                       | Task group        | Verification                                                     |
| ------------------------------------------------------------ | ----------------- | ---------------------------------------------------------------- |
| Create parser types                                          | Group 1           | `npm run typecheck` passes; types exported from `types/`         |
| Add default H1 sample                                        | Group 1           | Sample exported; H1 unit test references it                      |
| Implement `parseNumberMessage(rawInput)`                     | Group 2           | All unit tests pass; H1 sample matches expected summary          |
| Split code and payload only on the first `=`                 | Group 2           | Focused test `splits on first = only`                            |
| Split payload by newline                                     | Group 2           | H1 sample test asserts `sourceRows: 12`                          |
| Extract repeated groups globally per row                     | Group 2           | Focused test `multiple groups in one row`                        |
| Support quantity separators `x` and `*`                      | Group 2           | Focused tests `x separator` and `* separator`                    |
| Tolerate trailing punctuation                                | Group 2           | Focused test `trailing punctuation`                              |
| Normalize dots and commas                                    | Group 2           | Covered by H1 sample + repeated-separator test                   |
| Collapse repeated separators                                 | Group 2           | Focused test `normalize repeated separators`                     |
| Preserve leading-zero strings                                | Group 2           | Focused test `preserves 07, 00, 03`                              |
| Convert only quantity to number                              | Group 2           | Type-level + focused test `keep 07 and 7 separate`               |
| Flatten atomic items                                         | Group 2           | H1 sample asserts `atomicItems: 93`                              |
| Aggregate exact-string duplicates                            | Group 2           | Focused test `basic duplicate aggregation`                       |
| Preserve quantity breakdown                                  | Group 2           | Focused test `breakdown visible` (implicit in H1 summary)        |
| Sort values naturally                                        | Group 2           | Focused test `natural sort`                                      |
| Return trace items                                           | Group 2           | Trace array shape verified in H1 test                            |
| Return clear validation errors                               | Group 2           | Focused tests `missing =` and `alphabetic item`                  |
| Add focused unit tests                                       | Group 2           | `npm run test` passes ≥ 10 new tests covering the required cases |
| **Exit criterion**: Parser tests pass                        | Group 2           | `npm run test` passes                                            |
| **Exit criterion**: Default sample produces expected summary | Group 2           | H1 sample test asserts the four summary numbers                  |
| **Exit criterion**: Parsing logic is isolated from React UI  | Group 1 + Group 2 | Parser is in `src/features/parser/lib/`, no React imports        |

All Phase 3 items map into the two groups. No item is deferred.

## Relevant Trusted Skills

| Task Group                                | Required Skill                                                       | Install If Missing? | Reason                                                                                                                                                       |
| ----------------------------------------- | -------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Group 1 — parser types and default sample | none                                                                 | no                  | Pure type/sample scaffolding; no external skill is more authoritative than the AGENTS.md parser contract.                                                    |
| Group 2 — pure parser function + tests    | `obra/superpowers/test-driven-development` (optional, planning only) | no                  | Writing tests first is the project's verification order, but the TDD skill is a methodology overlay, not a parser-specific tool. No install during planning. |

The Phase 3 plan does not require any new external skill install during planning. If the user explicitly requests execution of Group 2 and wants TDD coaching from a skill, the allowlisted `obra/superpowers/test-driven-development` is the only candidate. Install only on explicit request.

## Current Repository State

- Branch: `dev`, working tree clean, head `c70ff27` (post-Phase 3).
- `src/features/parser/` exists and is fully implemented. `types/`, `constants/`, `lib/`, `__TESTS__/`, plus a barrel `index.ts` that re-exports types, `DEFAULT_H1_SAMPLE`, and `parseNumberMessage`.
- `src/features/parser/lib/__TESTS__/parse-number-message.test.ts` covers the full H1 summary and 10 focused cases (18 tests total, all passing).
- Phase 3 implementation landed in two commits: `3d89921` (Group 1 scaffold) and `d4d8598` (Group 2 parser + tests).
- `vitest.config.ts` was already configured before Phase 3: `jsdom` env, `setupFiles: ["./src/test/setup.ts"]`, `include: ["src/**/*.{test,spec}.{ts,tsx}"]` — `.test.ts` next to source (including in `__TESTS__/`) runs out of the box.
- Existing test pattern: `src/features/auth/lib/__TESTS__/auth-errors.test.ts` (mirrored by parser tests).
- `idb-keyval`, `zustand`, `react`, `vitest` are already installed — no new dependency was required for Phase 3.
- Existing scripts cover `test`, `typecheck`, `lint`, `format`, `build` — no new script wiring was required.

# Task Groups

## Group 1 — Parser types and default H1 sample

### Purpose

Stand up the parser feature folder layout and define the public data shape that `parseNumberMessage` will return, plus export the canonical default H1 sample string used by both the unit tests and (later) the parser UI as the "Reset Sample" default. This is pure scaffolding — no business logic yet — so it can be verified in isolation before the real parser lands.

### Depends On

- Nothing (Phase 2 is complete; no other Phase 3 group required for the type contract).

### Files Likely Touched

- [src/features/parser/types/parser-types.ts](src/features/parser/types/parser-types.ts) _(new)_
- [src/features/parser/constants/default-sample.ts](src/features/parser/constants/default-sample.ts) _(new)_
- [src/features/parser/index.ts](src/features/parser/index.ts) _(new, barrel)_

### Checklist

- [x] Create `src/features/parser/` with `types/`, `constants/`, `lib/`, `__TESTS__/` subfolders.
- [x] Define `ParserAtomicItem` (string value, preserved exactly; e.g. `"07"`).
- [x] Define `ParserExtractedGroup` (string value, array of breakdown items, numeric `quantity`).
- [x] Define `ParserTraceEntry` (one entry per row: `rowIndex`, original `rawRow`, list of groups found, optional `error` or `warning`).
- [x] Define `ParserSummary` (the six counts the UI will render: `code`, `sourceRows`, `extractedGroups`, `atomicItems`, `totalQuantity`, `warnings`).
- [x] Define `ParserValidationError` (`code`, `message` — discriminated literal strings like `"missing-equals"`, `"alphabetic-item"`).
- [x] Define `ParserResult` (summary, rawGroups, aggregatedRows, trace, warnings, errors).
- [x] Make `ParserAtomicItem` and `ParserExtractedGroup["value"]` explicitly `string` (never `number`) to enforce the leading-zero preservation contract at the type level.
- [x] Export `DEFAULT_H1_SAMPLE` constant containing the canonical 12-row H1 sample (so Group 2 and the future UI share one source of truth).
- [x] Add a tiny barrel `src/features/parser/index.ts` re-exporting types and the default sample.
- [x] Run `npm run typecheck` and `npm run lint` after this group; both must pass.

### Verification

- [x] `npm run format` — passes
- [x] `npm run lint` — passes
- [x] `npm run typecheck` — passes
- [x] `npm run test` — passes (existing 21 tests unchanged; this group adds zero new runtime code)

### Exit Criteria

- [x] `src/features/parser/types/parser-types.ts` exists and exports all six types.
- [x] `DEFAULT_H1_SAMPLE` is exported and is a non-empty string ending with the last H1 row.
- [x] No React, Firebase, or DOM imports inside `src/features/parser/`.
- [x] `npm run typecheck` and `npm run lint` pass.

### Suggested Commit

`chore(parser): scaffold parser types and default h1 sample`

---

## Group 2 — Pure `parseNumberMessage` + focused unit tests

### Purpose

Implement the deterministic parser as a single pure function and cover it with the required test cases. The function must be a side-effect-free transformation that takes the raw string and returns the full `ParserResult`. All ten required test cases from `AGENTS.md` (`Required Parser Test Cases`) and the H1 summary assertion live in this group. No React, no Firebase, no IndexedDB — this group is the parser heart of the MVP and must pass in isolation.

### Depends On

- Group 1 (types and `DEFAULT_H1_SAMPLE`).

### Files Likely Touched

- [src/features/parser/lib/parse-number-message.ts](src/features/parser/lib/parse-number-message.ts) _(new)_
- [src/features/parser/lib/**TESTS**/parse-number-message.test.ts](src/features/parser/lib/__TESTS__/parse-number-message.test.ts) _(new)_
- [src/features/parser/index.ts](src/features/parser/index.ts) _(re-export the parser function)_

### Implementation guidance (does not replace the Checklist below)

The function is structured as a small pipeline of pure helpers so the rules are easy to test in isolation:

```text
splitCodeAndPayload(rawInput)     -> { code, payload }   // split on FIRST '=' only
splitRows(payload)               -> string[]            // split on '\n', keep non-empty
extractGroupsFromRow(row)        -> ParserExtractedGroup[]
normalizeItem(rawToken)          -> string              // collapse repeated dots/commas, keep leading zeros
parseQuantity(rawToken)          -> number | null       // trailing punctuation stripped before parsing
aggregateGroups(allGroups)       -> aggregatedRows      // exact-string merge, quantities summed, breakdown preserved
sortAggregated(aggregatedRows)   -> aggregatedRows      // natural sort
buildSummary(result)             -> ParserSummary        // the six required counts
collectTrace(rows, groups)       -> ParserTraceEntry[]
collectErrors(rawInput, rows)    -> ParserValidationError[]
```

Rules to encode (mapped to `AGENTS.md` -> **Parser Requirements**):

- Split only the first `=`. If there is no `=`, emit a single `missing-equals` error.
- One row may contain multiple groups — do not use `row.split("x")` naively; tokenize by detecting quantity separators (`x` or `*`) that follow a numeric item and a quantity.
- Tolerate trailing punctuation (`,`, `.`, `;`, `!`, `?`, whitespace) attached to a quantity.
- Normalize an item token by collapsing repeated `.` or `,` (e.g. `1..2,,3` → `1.2.3`-style behavior is not the goal; the goal is `1.2.3` to remain `1.2.3` and `1,,2` to remain `1,2` — preserve the string but collapse runs of the **same** separator to a single instance; never strip leading zeros).
- Convert **only** the quantity to `number`; item values stay as strings.
- Aggregation key is the exact string value. `07` and `7` must remain separate rows; their quantities are summed across the row's own breakdown.
- Natural sort: split each value on runs of digits/non-digits and compare numerically for digit runs.

### Checklist

- [x] Implement `parseNumberMessage(rawInput: string): ParserResult` in `src/features/parser/lib/parse-number-message.ts`.
- [x] Export it from `src/features/parser/index.ts`.
- [x] Keep the implementation side-effect-free; no module-level mutable state, no `Date.now`, no `Math.random`.
- [x] Add the **full H1 sample** test in `parse-number-message.test.ts` asserting the exact summary:
  - `code === "H1"`
  - `summary.sourceRows === 12`
  - `summary.extractedGroups === 13`
  - `summary.atomicItems === 93`
  - `summary.totalQuantity === 395`
- [x] Add focused tests for each of the 10 required cases:
  - [x] `H1=30x3` followed by `30x4` aggregates to quantity `7` for value `30` (and verifies the breakdown is `[3, 4]`).
  - [x] Multiple groups in one row (e.g. `H1=30x3 40x2` yields two groups in a single trace row).
  - [x] `*` separator produces the same result as `x` for equivalent input.
  - [x] Leading-zero preservation: input containing `07`, `00`, `03` keeps those exact strings in `aggregatedRows` and trace.
  - [x] Normalize repeated separators: a token like `1,,2` or `1..2` is collapsed to a stable form and the row still parses.
  - [x] Missing `=` produces a `missing-equals` validation error and an empty summary.
  - [x] Alphabetic item (e.g. `H1=abc x 3`) is rejected with an `alphabetic-item` validation error and the offending row is excluded from `aggregatedRows`.
  - [x] Trailing punctuation: `H1=30x3.` and `H1=30x3,` both parse to quantity `3` for value `30`.
  - [x] `07` and `7` remain separate aggregated rows (exact-string grouping).
- [x] Add an `aggregatedRows` order assertion: after parsing, rows are returned in natural sort order (e.g. `1, 2, 07, 10` — not lexicographic).
- [x] Add a `trace` shape assertion: the trace array length equals `sourceRows`, and each entry exposes the original `rawRow` string.
- [x] Add a `warnings` assertion for the H1 sample (the canonical sample should produce zero warnings and zero errors).

### Verification

- [x] `npm run test -- src/features/parser/lib/__TESTS__/parse-number-message.test.ts` — passes (focused, 18 tests)
- [x] `npm run format` — passes
- [x] `npm run lint` — passes
- [x] `npm run typecheck` — passes
- [x] `npm run test` — passes for the full suite (existing 21 + new parser tests, 39 total)
- [x] `npm run build` — passes
- [x] Confirm via `git grep -l "react" src/features/parser/` that no React import leaked into the parser.

### Exit Criteria

- [x] All required test cases pass.
- [x] Default H1 sample produces the exact expected summary.
- [x] `src/features/parser/lib/parse-number-message.ts` is a pure function — no React, Firebase, DOM, or network imports.
- [x] `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all pass.
- [x] No `userId` or Firestore fields are introduced in this phase (those belong to Phase 6).

### Suggested Commit

`feat(parser): add deterministic message parser with focused tests`

---

# Parallelization Notes

## Safe parallel read-only work

- Inspecting the existing `src/features/auth/lib/__TESTS__/auth-errors.test.ts` test file to confirm the project's vitest conventions (one-off read, can happen before Group 1 starts).
- Cross-checking `AGENTS.md` -> **Parser Requirements** against `ROADMAP.md` Phase 3 (one-off read, no parallelism needed since the agent has both files in context already).

## Must remain sequential

- Group 1 must land before Group 2 (the parser function returns the types defined in Group 1 and the test imports `DEFAULT_H1_SAMPLE`).
- Group 2's implementation and its test file are in the same commit's scope, but the tests are the verification — do not merge Group 2's commit until `npm run test` passes.
- No other file outside `src/features/parser/` is touched in Phase 3 — do not preemptively scaffold stores, hooks, components, or routes (those belong to Phase 4 and Phase 5).

## Recommended Starting Group

- Start with **Group 1** (types and default sample). It is the smallest first group: ~5 minutes of work, no behavior, fully verifiable by `typecheck` + `lint`. It produces the type contract that Group 2 implements against, and `DEFAULT_H1_SAMPLE` becomes the single source of truth reused by the parser UI in Phase 5.
