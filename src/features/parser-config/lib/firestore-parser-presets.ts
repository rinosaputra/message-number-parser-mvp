/**
 * Repository for the `parserPresets` Firestore collection.
 *
 * Mirrors the `parsing-records` repository pattern: this is the only
 * module in the parser-config feature that imports `firebase/firestore`.
 * UI components and hooks must go through this repository.
 *
 * Conventions:
 *  - `userId` is derived from `auth.currentUser` (never from a form).
 *  - `createdAt` / `updatedAt` are stamped with `serverTimestamp()`.
 *  - Missing-user callers throw `FirestoreAuthError`.
 *  - Sub-collection deletion (`versions`, `exampleCases`) is NOT
 *    cascaded here. Phase 11 owns the explicit delete flow; a comment
 *    in `deleteCurrentUserParserPreset` records the deferred behavior.
 */

import type { DocumentData } from "firebase/firestore";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { auth } from "@/lib/firebase/firebase-auth";
import { db } from "@/lib/firebase/firestore";

import { parserPresetInputSchema } from "../types/parser-preset.schema";
import type { ParserPreset, ParserPresetDocument, ParserPresetInput } from "../types/parser-preset";

import { FirestoreAuthError } from "./parser-config.errors";

// ── Constants ─────────────────────────────────────────────────────────────

const COLLECTION_NAME = "parserPresets" as const;
const QUERY_LIMIT = 50;

// ── Internal helpers ──────────────────────────────────────────────────────

function requireCurrentUser(): { uid: string } {
  const user = auth.currentUser;
  if (user === null) {
    throw new FirestoreAuthError();
  }
  return { uid: user.uid };
}

function toDocument(id: string, data: DocumentData): ParserPreset {
  return { id, ...(data as ParserPresetDocument) };
}

// ── Public API ────────────────────────────────────────────────────────────

/**
 * Create a new user-owned parser preset. The repository always sets
 * `builtIn: false`; built-in presets are read-only registry entries
 * (see G6) and the security rules in G4 also block their creation.
 *
 * `userId`, `createdAt`, and `updatedAt` are filled in server-side and
 * are not part of the input contract.
 */
export async function createParserPreset(input: ParserPresetInput): Promise<ParserPreset> {
  const parsed = parserPresetInputSchema.parse(input);
  const { uid } = requireCurrentUser();
  const ref = doc(collection(db, COLLECTION_NAME));
  const data: ParserPresetDocument = {
    userId: uid,
    name: parsed.name,
    ...(parsed.description !== undefined ? { description: parsed.description } : {}),
    builtIn: false,
    schemaVersion: 1,
    createdAt: serverTimestamp() as ParserPresetDocument["createdAt"],
    updatedAt: serverTimestamp() as ParserPresetDocument["updatedAt"],
  };
  await setDoc(ref, data);
  return { id: ref.id, ...data };
}

/**
 * Rename an existing parser preset owned by the current user. The
 * Firestore Security Rules in G4 enforce ownership; the client does
 * not re-check `userId` here.
 */
export async function renameParserPreset(presetId: string, name: string): Promise<void> {
  requireCurrentUser();
  if (name.trim().length === 0) {
    throw new Error("Parser preset name must not be empty.");
  }
  const ref = doc(db, COLLECTION_NAME, presetId);
  await updateDoc(ref, {
    name,
    updatedAt: serverTimestamp(),
  });
}

/**
 * List the signed-in user's most recent parser presets (up to 50),
 * ordered by `createdAt` descending. Built-in presets live in a
 * static registry (G6) and are not returned by this query.
 */
export async function listCurrentUserParserPresets(): Promise<ParserPreset[]> {
  const { uid } = requireCurrentUser();
  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", uid),
    orderBy("createdAt", "desc"),
    limit(QUERY_LIMIT),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((snapshotDoc) =>
    toDocument(snapshotDoc.id, snapshotDoc.data() as DocumentData),
  );
}

/**
 * Fetch a single parser preset by id. Returns `null` when the document
 * does not exist or is not visible to the signed-in user (the security
 * rules reject cross-user reads at the SDK boundary).
 */
export async function getCurrentUserParserPresetById(
  presetId: string,
): Promise<ParserPreset | null> {
  requireCurrentUser();
  const ref = doc(db, COLLECTION_NAME, presetId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    return null;
  }
  return toDocument(snapshot.id, snapshot.data() as DocumentData);
}

/**
 * Delete a parser preset owned by the current user.
 *
 * Sub-collection cleanup (the nested `versions` and
 * `versions/{versionId}/exampleCases` documents) is intentionally NOT
 * cascaded here. The Firestore client SDK does not support recursive
 * delete without a Cloud Function; the explicit version-by-version
 * delete is owned by the Phase 11 builder UI, which knows which
 * versions to keep and which to discard. A future Cloud Function
 * could sweep orphaned versions on a schedule.
 */
export async function deleteCurrentUserParserPreset(presetId: string): Promise<void> {
  requireCurrentUser();
  const ref = doc(db, COLLECTION_NAME, presetId);
  await deleteDoc(ref);
}
