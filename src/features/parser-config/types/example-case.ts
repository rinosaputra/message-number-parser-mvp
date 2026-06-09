/**
 * Example-case domain for the parser-configuration feature.
 *
 * An example case is a named input/output pair used for validating parser
 * versions (Phase 11). The case lives in the nested sub-collection
 * `parserPresets/{presetId}/versions/{versionId}/exampleCases/{caseId}`.
 */

import type { Timestamp } from "firebase/firestore";

/** The exact document shape stored in Firestore. */
export interface ExampleCaseDocument {
  /** Derived from Firebase Auth at write time. */
  userId: string;
  /** Human-readable label for the test case. */
  name: string;
  /** The raw-input text the test runs against. */
  rawInput: string;
  /** Expected aggregated rows (exact-string comparison). */
  expectedAggregatedRows: { value: string; breakdown: number[]; quantity: number }[];
  /** Expected atomic item count. */
  expectedAtomicItems?: number;
  /** Expected total quantity. */
  expectedTotalQuantity?: number;
  /** Migration key. Phase 9 always writes `1`. */
  schemaVersion: 1;
  /** Firestore write-time stamp. */
  createdAt: Timestamp;
  /** Firestore write-time stamp (same as createdAt on creation). */
  updatedAt: Timestamp;
}

/** Fields the client sends when creating or updating an example case. */
export interface ExampleCaseInput {
  /** Human-readable label. */
  name: string;
  /** The raw-input text the test runs against. */
  rawInput: string;
  /** Expected aggregated rows (exact-string comparison). */
  expectedAggregatedRows: { value: string; breakdown: number[]; quantity: number }[];
  /** Expected atomic item count. */
  expectedAtomicItems?: number;
  /** Expected total quantity. */
  expectedTotalQuantity?: number;
}

/** A `ExampleCaseDocument` with the document id attached. */
export type ExampleCase = ExampleCaseDocument & { id: string };
