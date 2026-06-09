/**
 * Repository for the
 *   parserPresets/{presetId}/versions/{versionId}/exampleCases
 * Firestore sub-collection.
 *
 * An example case is a named input/output pair used to validate a
 * parser version (Phase 11). This module owns the SDK boundary for
 * example cases and mirrors the conventions used by the parent
 * parser-versions repository: `userId` from `auth.currentUser`,
 * `serverTimestamp()` for create/update, `FirestoreAuthError` when
 * the caller is not signed in.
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

import type { ExampleCase, ExampleCaseDocument, ExampleCaseInput } from "../types/example-case";
import { exampleCaseInputSchema } from "../types/example-case.schema";

import { FirestoreAuthError } from "./parser-config.errors";

// ── Constants ─────────────────────────────────────────────────────────────

const PARENT_COLLECTION = "parserPresets" as const;
const VERSIONS_SUBCOLLECTION = "versions" as const;
const EXAMPLES_SUBCOLLECTION = "exampleCases" as const;
const QUERY_LIMIT = 100;

// ── Internal helpers ──────────────────────────────────────────────────────

function requireCurrentUser(): { uid: string } {
  const user = auth.currentUser;
  if (user === null) {
    throw new FirestoreAuthError();
  }
  return { uid: user.uid };
}

function toDocument(id: string, data: DocumentData): ExampleCase {
  return { id, ...(data as ExampleCaseDocument) };
}

function examplesCollection(presetId: string, versionId: string) {
  return collection(
    db,
    PARENT_COLLECTION,
    presetId,
    VERSIONS_SUBCOLLECTION,
    versionId,
    EXAMPLES_SUBCOLLECTION,
  );
}

function exampleDocRef(presetId: string, versionId: string, caseId: string) {
  return doc(
    db,
    PARENT_COLLECTION,
    presetId,
    VERSIONS_SUBCOLLECTION,
    versionId,
    EXAMPLES_SUBCOLLECTION,
    caseId,
  );
}

// ── Public API ────────────────────────────────────────────────────────────

/**
 * Add a new example case to a parser version. The repository fills in
 * `userId`, `createdAt`, and `updatedAt`.
 */
export async function addExampleCase(
  presetId: string,
  versionId: string,
  input: ExampleCaseInput,
): Promise<ExampleCase> {
  const parsed = exampleCaseInputSchema.parse(input);
  const { uid } = requireCurrentUser();
  const ref = doc(examplesCollection(presetId, versionId));
  const data: ExampleCaseDocument = {
    userId: uid,
    name: parsed.name,
    rawInput: parsed.rawInput,
    expectedAggregatedRows: parsed.expectedAggregatedRows,
    ...(parsed.expectedAtomicItems !== undefined
      ? { expectedAtomicItems: parsed.expectedAtomicItems }
      : {}),
    ...(parsed.expectedTotalQuantity !== undefined
      ? { expectedTotalQuantity: parsed.expectedTotalQuantity }
      : {}),
    schemaVersion: 1,
    createdAt: serverTimestamp() as ExampleCaseDocument["createdAt"],
    updatedAt: serverTimestamp() as ExampleCaseDocument["updatedAt"],
  };
  await setDoc(ref, data);
  return { id: ref.id, ...data };
}

/**
 * List the example cases attached to a parser version, ordered by
 * `createdAt` ascending (oldest first — natural reading order for
 * test cases).
 */
export async function listExampleCases(
  presetId: string,
  versionId: string,
): Promise<ExampleCase[]> {
  const { uid } = requireCurrentUser();
  const q = query(
    examplesCollection(presetId, versionId),
    where("userId", "==", uid),
    orderBy("createdAt", "asc"),
    limit(QUERY_LIMIT),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((snapshotDoc) =>
    toDocument(snapshotDoc.id, snapshotDoc.data() as DocumentData),
  );
}

/**
 * Patch an existing example case. Only the user-supplied fields are
 * updated; `userId` and `createdAt` are immutable.
 */
export async function updateExampleCase(
  presetId: string,
  versionId: string,
  caseId: string,
  patch: Partial<ExampleCaseInput>,
): Promise<void> {
  requireCurrentUser();
  const parsed = exampleCaseInputSchema.partial().parse(patch);
  const ref = exampleDocRef(presetId, versionId, caseId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error(`Example case ${caseId} not found.`);
  }
  const update: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (parsed.name !== undefined) {
    update.name = parsed.name;
  }
  if (parsed.rawInput !== undefined) {
    update.rawInput = parsed.rawInput;
  }
  if (parsed.expectedAggregatedRows !== undefined) {
    update.expectedAggregatedRows = parsed.expectedAggregatedRows;
  }
  if (parsed.expectedAtomicItems !== undefined) {
    update.expectedAtomicItems = parsed.expectedAtomicItems;
  }
  if (parsed.expectedTotalQuantity !== undefined) {
    update.expectedTotalQuantity = parsed.expectedTotalQuantity;
  }
  await updateDoc(ref, update);
}

/**
 * Delete an example case. The security rules in G4 enforce ownership;
 * the client does not re-check `userId` here.
 */
export async function deleteExampleCase(
  presetId: string,
  versionId: string,
  caseId: string,
): Promise<void> {
  requireCurrentUser();
  const ref = exampleDocRef(presetId, versionId, caseId);
  await deleteDoc(ref);
}
