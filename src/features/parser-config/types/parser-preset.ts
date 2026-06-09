/**
 * Parser-preset domain for the parser-configuration feature.
 *
 * A parser preset is a reusable parser identity owned by a single user
 * (or, for `builtIn: true`, shipped with the app). Presets carry
 * pointers to their latest draft and latest published version so the UI
 * can display them without an extra query.
 */

import type { Timestamp } from "firebase/firestore";

/** The exact document shape stored in Firestore. */
export interface ParserPresetDocument {
  /** Derived from Firebase Auth at write time for user presets. */
  userId: string;
  /** Human-readable name displayed in navigation. */
  name: string;
  /** Optional description for the preset. */
  description?: string;
  /** When `true`, this preset ships with the app and cannot be created or mutated by clients. */
  builtIn: boolean;
  /** Active draft version id, if one exists. */
  currentDraftVersionId?: string;
  /** Latest published version id, if one exists. */
  latestPublishedVersionId?: string;
  /** Migration key. Phase 9 always writes `1`. */
  schemaVersion: 1;
  /** Firestore write-time stamp. */
  createdAt: Timestamp;
  /** Firestore write-time stamp (same as createdAt on creation). */
  updatedAt: Timestamp;
}

/** Fields the client sends when creating or updating a preset. */
export interface ParserPresetInput {
  /** Human-readable name. */
  name: string;
  /** Optional description. */
  description?: string;
  /** Built-in presets cannot be created by the client (rules block it). */
  builtIn: boolean;
}

/** A `ParserPresetDocument` with the document id attached. */
export type ParserPreset = ParserPresetDocument & { id: string };
