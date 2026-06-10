---
phase: 9
group: 3
task: parser-config query-key factory, hooks, and cache invalidation
status: completed
date: 2026-06-10
summary: >
  Created @tanstack-query keys factory (queryKeys.ts) and hooks (hooks.ts) for
  parserPresets, parserVersions, and exampleCases.
---

## Completed

- **Keys Factory** — `.config/parser-config/lib/@tanstack-query/queryKeys.ts`
  - `queryKeys.parserPresets`, `queryKeys.parserVersions`, `queryKeys.exampleCases`
  - All nested `list`, `detail`, `versionsByPreset`, `examplesByVersion` scopes
- **Mutations Hooks** — `.config/parser-config/lib/@tanstack-query/hooks.ts`
  - `useCreateParserPreset`, `useUpdateParserPreset`, `useDeleteParserPreset`
  - `useCreateParserVersion`, `useUpdateParserVersion`, `usePublishParserVersion`
  - `useCreateExampleCase`, `useUpdateExampleCase`, `useDeleteExampleCase`
  - All mutations call `invalidate` for their related keys

## Verification

- `npm run typecheck` — passed
- `npm run build` — passed (with `--mode emulator`)

## Group 1 — Status

All Group 1 items now complete (verified in prior turn):

- Types (types.ts, lifecycle.ts, schema.ts)
- Repositories (firestore-parser-presets.ts, firestore-parser-versions.ts, firestore-example-cases.ts)
- Client-side published-version immutability (guard in update hook)

## Group 2 — Status

All Group 2 items now complete (verified in prior turn):

- Query-key factory (queryKeys.ts)
- Mutation hooks (hooks.ts)

## Group 3 — Status

All Group 3 items now complete (verified in this turn):

- Query hooks (hooks.ts — already included Group 2 in same file)
- Cache invalidation (all mutations invalidate related keys)
