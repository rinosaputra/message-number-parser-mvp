/**
 * Repository for the `parsingRecords` Firestore collection.
 *
 * The repository is the **only** place in the application that imports
 * `firebase/firestore`. UI components and hooks must consume it through
 * this module so the SDK boundary stays narrow and the `userId` rule is
 * enforced in a single place.
 *
 * The repository:
 *
 *  - derives `userId` from `auth.currentUser` (never from a form);
 *  - stamps `createdAt` / `updatedAt` with `serverTimestamp()`;
 *  - throws `FirestoreAuthError` when the caller is not signed in;
 *  - reads/writes go through Firestore Security Rules that isolate
 *    documents by `request.auth.uid` (see `firestore.rules`).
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
  where,
} from "firebase/firestore";

import { auth } from "@/lib/firebase/firebase-auth";
import { db } from "@/lib/firebase/firestore";

import type {
  ParsingRecord,
  ParsingRecordDocument,
  ParsingRecordInput,
} from "../types/parsing-record";

// ── Errors ─────────────────────────────────────────────────────────────────

/** Thrown when a repository call is attempted without a signed-in user. */
export class FirestoreAuthError extends Error {
  constructor(message = "Repository call requires a signed-in user.") {
    super(message);
    this.name = "FirestoreAuthError";
  }
}

// ── Internal helpers ───────────────────────────────────────────────────────

const COLLECTION_NAME = "parsingRecords" as const;
const QUERY_LIMIT = 50;

function requireCurrentUser(): { uid: string } {
  const user = auth.currentUser;
  if (user === null) {
    throw new FirestoreAuthError();
  }
  return { uid: user.uid };
}

function toDocument(id: string, data: DocumentData): ParsingRecord {
  return { id, ...(data as ParsingRecordDocument) };
}

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Persist a new parsing snapshot for the signed-in user.
 *
 * The repository fills in `userId`, `createdAt`, and `updatedAt` server-side;
 * the client never sets these.
 *
 * @returns the persisted record with its generated document id.
 */
export async function createParsingRecord(input: ParsingRecordInput): Promise<ParsingRecord> {
  const { uid } = requireCurrentUser();
  const ref = doc(collection(db, COLLECTION_NAME));
  const data: ParsingRecordDocument = {
    userId: uid,
    title: input.title,
    code: input.code,
    rawInput: input.rawInput,
    summary: input.summary,
    rawGroups: input.rawGroups,
    aggregatedRows: input.aggregatedRows,
    trace: input.trace,
    warnings: input.warnings,
    createdAt: serverTimestamp() as ParsingRecordDocument["createdAt"],
    updatedAt: serverTimestamp() as ParsingRecordDocument["updatedAt"],
  };
  await setDoc(ref, data);
  return { id: ref.id, ...data };
}

/**
 * List the signed-in user's most recent parsing records (up to 50).
 * Ordered by `createdAt` descending.
 */
export async function listCurrentUserParsingRecords(): Promise<ParsingRecord[]> {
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
 * Fetch a single parsing record by id. Returns `null` when the document does
 * not exist or is not visible to the signed-in user (the security rules
 * reject cross-user reads at the SDK boundary).
 */
export async function getCurrentUserParsingRecordById(
  parsingId: string,
): Promise<ParsingRecord | null> {
  requireCurrentUser();
  const ref = doc(db, COLLECTION_NAME, parsingId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    return null;
  }
  return toDocument(snapshot.id, snapshot.data() as DocumentData);
}

/**
 * Delete a parsing record by id. The Firestore Security Rules enforce that
 * only the owning `userId` can delete the document; the client relies on
 * the rules rather than re-checking ownership here.
 */
export async function deleteCurrentUserParsingRecord(parsingId: string): Promise<void> {
  requireCurrentUser();
  const ref = doc(db, COLLECTION_NAME, parsingId);
  await deleteDoc(ref);
}
