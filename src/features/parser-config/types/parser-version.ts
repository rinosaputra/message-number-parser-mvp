/**
 * Parser-version domain for the parser-configuration feature.
 *
 * A parser version is the editable, ordered transformation configuration
 * for a single parser preset. Versions come in two lifecycle states:
 *
 *   - `draft`   — mutable; can be edited or deleted.
 *   - `published` — immutable; created by `publishParserVersion`.
 *
 * The published snapshot is the artifact executed by `/parsing/new`
 * (Phase 11) and stored alongside the saved history record.
 */

import type { Timestamp } from "firebase/firestore";

import type { OutputConfiguration } from "./output-configuration";
import type { TransformationStep } from "./transformation-step";

export const PARSER_VERSION_LIFECYCLES = ["draft", "published"] as const;

export type ParserVersionLifecycle = (typeof PARSER_VERSION_LIFECYCLES)[number];

/**
 * The exact document shape stored in Firestore at
 * `parserPresets/{parserPresetId}/versions/{parserVersionId}`.
 */
export interface ParserVersionDocument {
  /** Derived from Firebase Auth at write time. */
  userId: string;
  /** Owning parser preset. Repeated on every version for rule checks. */
  parserPresetId: string;
  /** Monotonically increasing per preset. Assigned at create. */
  versionNumber: number;
  lifecycle: ParserVersionLifecycle;
  /** Human-readable label. Defaults to `v{n}` until Phase 11 adds a field. */
  label: string;
  /** Ordered transformation steps. */
  steps: TransformationStep[];
  /** Phase 11.5 stub. Every published version must carry one. */
  outputConfiguration: OutputConfiguration;
  /** Migration key. Phase 9 always writes `1`. */
  schemaVersion: 1;
  /** Firestore write-time stamp. */
  createdAt: Timestamp;
  /** Firestore write-time stamp (same as createdAt on creation). */
  updatedAt: Timestamp;
  /** Set when `lifecycle` transitions to `published`. */
  publishedAt?: Timestamp;
}

/** Fields the client sends when creating or updating a draft version. */
export interface ParserVersionInput {
  /** Owning parser preset. */
  parserPresetId: string;
  /** Human-readable label. */
  label: string;
  /** Ordered transformation steps. */
  steps: TransformationStep[];
  /** Phase 11.5 stub. Defaults to an empty table when omitted. */
  outputConfiguration?: OutputConfiguration;
}

/**
 * Frozen-at-publish shape. Identical to `ParserVersionDocument` but
 * with `lifecycle` narrowed to `"published"`. The repository and the
 * Firestore Security Rules refuse to update or delete documents of this
 * shape (G2 + G4).
 */
export type ParserVersionPublishedSnapshot = ParserVersionDocument & {
  lifecycle: "published";
  publishedAt: Timestamp;
  id: string;
};

/** A `ParserVersionDocument` with the document id attached. */
export type ParserVersion = ParserVersionDocument & { id: string };
