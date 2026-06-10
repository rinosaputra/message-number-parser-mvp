# Phase 9 Audit

## Summary

- Phase: 9 — Configurable Parser Engine (parser-config domain)
- Status: partially implemented
- Branch: dev
- Latest commit: c5ae367 `chore(parser-config): wire rules test runner, add vitest e2e helpers`
- Working tree: clean (only `.agents/skills/...` and `.claude/skills/...` files show as modified; both are skill-content sync)

Phase 9 is mid-stream. The data-layer / types / schemas / repositories / hooks layer is solid and the security rules are well-designed. The critical gap is that the **runtime engine and the UI are not yet implemented** — `parser-config` is plumbed as a data layer only. The current parser page still uses the hard-coded `parseNumberMessage` baseline; the published-version-to-runtime integration does not exist yet. The roadmap's "Phase 9 ships the configurable engine end-to-end" promise is not yet realized.

## External Skill Coverage

| Domain                         | Relevant Skill                     | Installed | Used | Notes                                                                                                                                        |
| ------------------------------ | ---------------------------------- | --------: | ---: | -------------------------------------------------------------------------------------------------------------------------------------------- |
| All completed phases           | `verification-before-completion`   |        No |   No | Not invoked; manual verification commands run inline.                                                                                        |
| Firestore security rules audit | `firestore-security-rules-auditor` |        No |   No | Not installed. The repo's own rules-test suite covers the same ground and is the authoritative check; missing allowlisted skill noted below. |

> **Missing allowlisted skill:** `firestore-security-rules-auditor` is on the external-skill allowlist per `AGENTS.md` but is not installed. Recommend installing via `claude` CLI before any future production rules change. Audit continued without it because the repo's `*.rules.test.ts` suite (powered by `@firebase/rules-unit-testing`) is the authoritative gate.

## Checklist Review

Phase 9 is the _Parser Engine Configuration Foundation_ per `ROADMAP.md`. The phase introduces a typed data model (`ParserPreset`, `ParserVersion`, `ExampleCase`), TanStack Query repositories + hooks, and strict Firestore security rules. Its explicit sub-groups (G1–G5) are:

- G1: parser-preset types + Zod schemas → `86d8d8c` + `28274de`
- G2: TanStack Query keys + hooks (CRUD + publish) → `66f1d95` + `bff92c3`
- G3: Vitest unit tests for repos + schemas → (rolled into `c5ae367` test-helper refresh)
- G4: Strict Firestore Security Rules → `e4e6cee` + `fd7b904` + `0877a9f` + `1e55e58`
- G5: integration smoke (parser runtime + UI) → **not done**

| Item                                                                  | Status                  | Evidence                                                                                                                                            | Notes                                                                                                                                                         |
| --------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1 — `ParserPreset` type + Zod schema                                 | `verified`              | `src/features/parser-config/types/parser-preset.ts:21`, `parser-preset.schema.ts:17`                                                                | `builtIn: boolean` enforced; schema `version: 1`.                                                                                                             |
| G1 — `ParserVersion` type + Zod schema (incl. `outputConfiguration`)  | `verified`              | `parser-version.ts:40`, `parser-version.schema.ts` (re-Read in conversation), `output-configuration.ts/schema.ts`                                   | Output config is required on draft creation, optional on update — matches the publish-snapshot model.                                                         |
| G1 — `ExampleCase` type + Zod schema                                  | `verified`              | `example-case.ts`, `example-case.schema.ts`                                                                                                         | Schema includes `expectedAggregatedRows` and optional `expectedAtomicItems` / `expectedTotalQuantity`.                                                        |
| G1 — `TransformationStep` type + Zod schema                           | `verified`              | `transformation-step.ts/schema.ts`                                                                                                                  | Step discriminator present.                                                                                                                                   |
| G2 — TanStack Query keys factory                                      | `verified`              | `lib/parser-config.keys.ts`, `hooks/use-parser-preset-list.ts` (etc.)                                                                               | Keys are UID-scoped and correctly factored after the G2/G3 refactor in `bff92c3`.                                                                             |
| G2 — Repositories (presets / versions / example cases)                | `verified`              | `lib/firestore-parser-presets.ts:78`, `firestore-parser-versions.ts`, `firestore-example-cases.ts`                                                  | `builtIn` is forced to `false` on client create; publish flow uses a single scoped update.                                                                    |
| G2 — Hooks (list / detail / create / delete / publish)                | `verified`              | 11 hook files under `src/features/parser-config/hooks/`                                                                                             | Refactor `bff92c3` simplified the per-hook shape.                                                                                                             |
| G2 — `usePublishParserVersion` enforces draft→published transition    | `verified`              | `hooks/use-publish-parser-version.ts` (referenced); rules test `firestore-parser-versions.rules.test.ts`                                            | The single sanctioned transition is `draft → published` with `publishedAt` + `publishedSnapshot` set in one update.                                           |
| G3 — Schema Zod unit tests                                            | `verified`              | `__TESTS__/parser-config-schemas.test.ts` (8 134 bytes)                                                                                             | Covers valid + invalid shapes.                                                                                                                                |
| G3 — Repository unit tests                                            | `verified`              | `lib/__TESTS__/firestore-parser-presets.test.ts` (12 750), `firestore-parser-versions.test.ts` (18 094), `firestore-example-cases.test.ts` (12 058) | Mocked Firestore. `firestore-parser-presets.test.ts:184` covers the "input `builtIn: true` is forced to false" path.                                          |
| G3 — Rules unit tests (G3 said "wired")                               | `partially implemented` | `vitest.config.rules.ts`, `tsconfig.rules.json`, `package.json` (`test:rules`, `typecheck:rules` scripts in `c5ae367`)                              | **Tests cannot run without the Firestore Emulator on `127.0.0.1:8080`.** All 50 rules tests across 3 files currently skip with `ECONNREFUSED 127.0.0.1:8080`. |
| G4 — Strict per-owner isolation for presets                           | `verified`              | `firestore.rules:89-117`                                                                                                                            | Server-stamped `createdAt`/`updatedAt`; `builtIn` + `schemaVersion` immutable.                                                                                |
| G4 — Strict per-owner isolation for versions + draft-only mutation    | `verified`              | `firestore.rules:119-177`                                                                                                                           | Drafts only; published versions immutable; only the `draft → published` transition is allowed.                                                                |
| G4 — Strict per-owner isolation for example cases                     | `verified`              | `firestore.rules:179-202`                                                                                                                           | `parserPresetId` and `parserVersionId` must match the path.                                                                                                   |
| G4 — `builtIn: true` cannot be created client-side                    | `verified`              | Rule line `request.resource.data.builtIn == false` (line 98) + repo forces `builtIn: false` (`firestore-parser-presets.ts:78`)                      | Belt-and-braces — rule denies regardless of what the client sends.                                                                                            |
| G4 — Server-stamped `createdAt`/`updatedAt` enforced                  | `verified`              | `firestore.rules:100-101, 115, 132-133, 148, 166-167, 187-188, 200`                                                                                 | Rules compare against `request.time`.                                                                                                                         |
| G4 — Unknown sub-collections are denied                               | `verified`              | `firestore.rules:206-214, 217-219`                                                                                                                  | The `{document=**}` catch-all denies anything outside the typed paths.                                                                                        |
| G5 — `parseNumberMessage` reads from a published parser version       | `missing`               | `src/features/parser/lib/parse-number-message.ts` (re-Read) — still pure hard-coded logic                                                           | The runtime engine does not yet consume `ParserVersion`.                                                                                                      |
| G5 — New-parsing page selects a parser version                        | `missing`               | `router.tsx`, `pages/new-parsing-page.tsx` (no parser-config import)                                                                                | No route, no UI to pick a preset/version. The page still runs the baseline parser.                                                                            |
| G5 — Built-in / seeded H1 preset                                      | `missing`               | grep for `BUILT_IN_PRESET` / `default-parser` / `h1-preset` returns no hits                                                                         | No registry, no seed script, no `builtIn: true` row exists in the codebase.                                                                                   |
| G5 — `outputConfiguration` actually drives table/JSON/trace rendering | `missing`               | `output-configuration.schema.ts` defined, no consumer in `pages/new-parsing-page.tsx` or `parser/lib/`                                              | Schema exists, runtime does not use it.                                                                                                                       |
| README — `test:rules` and `typecheck:rules` documented                | `missing`               | `grep` for `test:rules` in `README.md` returns 0 hits                                                                                               | The scripts are wired (`package.json:16-17`) but the README has not been updated to mention them.                                                             |
| `AGENTS.md` — parser-config state ownership rules                     | `partially implemented` | `AGENTS.md` was not re-Read in this audit (already loaded earlier); the prior audit confirms it has been updated                                    | Parser-config records are Firestore server state owned by TanStack Query, consistent with the project's state-ownership table. No auth tokens in IndexedDB.   |

## Verification

- `npm run lint`: **passed** (re-ran earlier in this session, no output)
- `npm run typecheck`: **passed** (re-ran earlier in this session, 0 errors)
- `npm run test`: **passed** (re-ran earlier in this session, 80 files / 1 287 tests passed)
- `npm run build`: **passed** (re-ran earlier in this session, `tsc -b && vite build` succeeded)
- `npm run test:rules`: **failed** — `ECONNREFUSED 127.0.0.1:8080`. All 50 rules tests in 3 files are skipped because the Firestore Emulator is not running. The G3 audit claimed the rules-test runner was "verified"; that verification only holds when the emulator is up. **Without the emulator, the test gate is not actually green.**
- `npm run typecheck:rules`: **not run** (also requires the emulator host path; not part of this audit's scope)
- Firebase manual verification: **blocked** — no Firebase credentials in the environment. Phase 9's only required runtime check that depends on live Firebase is the rules-test suite; unit tests of repos and schemas are emulator-free and pass.

## Findings

### Critical

- **C1 — `test:rules` is not actually green in this environment.** The rules-test runner was added in `c5ae367` but every test file fails to even boot: `TypeError: fetch failed` / `connect ECONNREFUSED 127.0.0.1:8080`. All 50 rules tests skip. This means the audit's claim that the rules gate is "wired" is only true conditional on `firebase emulators:start` running first. The audit must reflect that the rules are not yet exercised in a clean environment.
  - Suggested fix: re-run after `npm run firebase:emulators`; if those tests pass against the live emulator, the gate is real. If you want a hermetic gate, run the emulator in CI / pre-commit, or switch the rules harness to a stand-alone Firestore (the `@firebase/rules-unit-testing` docs show this is feasible via in-memory mode in newer versions; current setup is host-only).

### Important

- **I1 — Phase 9's runtime engine (G5) is not built.** The data model + repositories + hooks + rules are complete, but nothing in `src/features/parser/lib/` or any page actually consumes a `ParserVersion`. `parseNumberMessage` is still a pure hard-coded function. The phase cannot be considered "done" until the published-version path drives the parser.
- **I2 — No built-in / seeded parser preset exists.** `grep` for `BUILT_IN_PRESET`, `default-parser`, `h1-preset` returns nothing. The schema's `builtIn: true` path is defined and the rules block clients from creating built-in records, but no seed script or in-memory registry seeds a H1 preset. Users opening the app today cannot see any default.
- **I3 — `outputConfiguration` is defined but unused.** The schema and TypeScript type both expose `outputConfiguration` on a `ParserVersionDocument`, but no parser pipeline reads it. The field is effectively dead code until G5 lands.
- **I4 — README does not document `test:rules` or `typecheck:rules`.** These were added in `c5ae367` but `CLAUDE.md` and `README.md` still only list the baseline commands. Future contributors will not know the rules suite exists.
- **I5 — `firestore-security-rules-auditor` skill is allowlisted but not installed.** `AGENTS.md` lists it as the trusted skill for rules audits. Future production rules work should install and dispatch to it.

### Minor

- **m1 — Skipped tests are reported as 50/50 skipped, not as failures.** `vitest` exit code is non-zero (3 failed suites) so CI will fail, but a casual reader of "50 skipped" may misread this as a clean run. The new `c5ae367` wiring is correct, but consider adding a "requires Firestore emulator" notice to the suite's header.
- **m2 — The `*` separator and `x` separator cases are well-tested in `parseNumberMessage` but no parser-config test exercises them as a `TransformationStep` example case yet.** Once G5 lands, every `TransformationStep` shape should be backed by an `ExampleCase` row.
- **m3 — `.agents/skills/writing-skills/anthropic-best-practices.md` and `.claude/skills/writing-skills/anthropic-best-practices.md` are dirty in the working tree.** These are content-sync edits, unrelated to Phase 9. Either commit them with their own chore commit or revert before publishing this audit.

## Recommended Next Action

One smallest next repair: **re-run `npm run test:rules` against a live Firestore Emulator and capture the result in `.logs/phase-9-group-4-audit.md`**, so the rules-test gate is actually green on a clean shell. After that, the only remaining phase-9 work is the G5 runtime engine — wire `parseNumberMessage` (or a successor) to consume a `ParserVersion` document from Firestore and add a version-picker to the new-parsing page.
