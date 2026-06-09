/**
 * Parsing record types for the Firestore `parsingRecords` collection.
 *
 * These types enforce the state-ownership boundary: the repository owns all
 * Firestore SDK calls; UI layers never import `firebase/firestore` directly.
 */

import type { Timestamp } from "firebase/firestore";

// ── Snapshot shape (what the UI creates and what Firestore stores) ────────

/** The exact document shape stored in Firestore. */
export interface ParsingRecordDocument {
  /** Derived from Firebase Auth at write time. */
  userId: string;
  /** User-facing title for this parsed result. */
  title: string;
  /** The code prefix extracted before the first `=`. */
  code: string;
  /** The original raw input text (what the user pasted). */
  rawInput: string;
  /** Summary counts rendered on the summary cards. */
  summary: {
    code: string;
    sourceRows: number;
    extractedGroups: number;
    atomicItems: number;
    totalQuantity: number;
    warnings: number;
  };
  /** Groups extracted per raw row (pre-aggregation). */
  rawGroups: { value: string; breakdown: number[]; quantity: number }[];
  /** Aggregated rows (duplicates merged, quantities summed). */
  aggregatedRows: { value: string; breakdown: number[]; quantity: number }[];
  /** One trace entry per source row. */
  trace: {
    rowIndex: number;
    rawRow: string;
    groups: string[];
    error?: string;
  }[];
  /** Validation errors that prevented the parse from succeeding fully. */
  warnings: number;
  /** Firestore write-time stamp. */
  createdAt: Timestamp;
  /** Firestore write-time stamp (same as createdAt on creation). */
  updatedAt: Timestamp;
}

/** Fields sent by the client when creating a new record. */
export interface ParsingRecordInput {
  /** Will be replaced by `auth.currentUser.uid` in the repository. */
  title: string;
  code: string;
  rawInput: string;
  summary: ParsingRecordDocument["summary"];
  rawGroups: ParsingRecordDocument["rawGroups"];
  aggregatedRows: ParsingRecordDocument["aggregatedRows"];
  trace: ParsingRecordDocument["trace"];
  warnings: number;
}

/** Lightweight projection for the history list cards. */
export interface ParsingRecordSummary {
  id: string;
  userId: string;
  title: string;
  code: string;
  sourceRows: number;
  extractedGroups: number;
  atomicItems: number;
  totalQuantity: number;
  warnings: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** A `ParsingRecordDocument` with the document ID attached. */
export type ParsingRecord = ParsingRecordDocument & { id: string };
