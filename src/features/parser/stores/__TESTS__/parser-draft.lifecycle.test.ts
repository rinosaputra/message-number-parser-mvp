// Lifecycle suite for the parser-draft store.
//
// Each test in this file exercises the real `idb-keyval` backend (the
// `idbAdapter` from `src/lib/storage/indexed-db-storage.ts`) so that
// UID scoping, corruption fallback, and reset semantics are verified
// end-to-end against actual IndexedDB writes/reads.
//
// vitest is configured with the `jsdom` environment, which does NOT
// provide a working `indexedDB` global. Adding a test-only polyfill
// such as `fake-indexeddb` is blocked by the AGENTS.md dependency rule
// (it is not in the approved stack and would need an explicit
// purpose/advantages/disadvantages review).
//
// Decision: this suite is intentionally skipped. The deterministic
// parser-draft logic is already covered by
// `parser-draft.store.test.ts` (pure unit tests against an in-memory
// adapter). The real-IDB round-trip belongs in a Playwright E2E test
// using the Phase 1.6 stack, where the browser provides a real
// `indexedDB` global.
//
// Re-enable this file by:
//   1. approving `fake-indexeddb` as a devDependency (or wiring a
//      browser environment into vitest), and
//   2. restoring the `describe(...)` block below.

import { describe, it } from "vitest";

describe("parser-draft store lifecycle (real idb)", () => {
  it.skip("is skipped pending an approved IndexedDB polyfill in the test environment", () => {
    // see file header for context
  });
});
