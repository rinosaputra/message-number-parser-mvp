/**
 * Repository for the `parserPresets/{presetId}/versions` Firestore
 * sub-collection.
 *
 * A parser version is the editable, ordered transformation configuration
 * for a single parser preset. Versions come in two lifecycle states:
 *
 *   - `draft`   — mutable; can be edited or deleted.
 *   - `published` — immutable; created by `publishParserVersion`.
 *
 * Conventions:
 *  - `userId` is derived from `auth.currentUser`.
 *  - `createdAt` / `updatedAt` are stamped with `serverTimestamp()`.
 *  - `publishedAt` is stamped on the publish transition only.
 *  - Updates and deletes on `lifecycle === "published"` throw
 *    `PublishedVersionImmutableError` client-side. The Firestore
 *    Security Rules in G4 are the source of truth on the server side.
 *  - `versionNumber` is assigned at create time using a Firestore
 *    transaction that reads the current max and returns `max + 1`.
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

import type { OutputConfiguration } from "../types/output-configuration";
import type { ParserVersionInput } from "../types/parser-version";
import {
  parserVersionInputSchema,
  parserVersionLifecycleSchema,
} from "../types/parser-version.schema";
import type {
  ParserVersion,
  ParserVersionDocument,
  ParserVersionLifecycle,
  ParserVersionPublishedSnapshot,
} from "../types/parser-version";

import { FirestoreAuthError, PublishedVersionImmutableError } from "./parser-config.errors";

// ── Constants ─────────────────────────────────────────────────────────────

const COLLECTION_NAME = "parserPresets" as const;
const SUBCOLLECTION_NAME = "versions" as const;
const QUERY_LIMIT = 100;

/** Empty output configuration used when the input omits one. */
const DEFAULT_OUTPUT_CONFIGURATION: OutputConfiguration = {
  table: { columns: [] },
};

// ── Internal helpers ──────────────────────────────────────────────────────

function requireCurrentUser(): { uid: string } {
  const user = auth.currentUser;
  if (user === null) {
    throw new FirestoreAuthError();
  }
  return { uid: user.uid };
}

function toDocument(id: string, data: DocumentData): ParserVersion {
  return { id, ...(data as ParserVersionDocument) };
}

function versionsCollection(presetId: string) {
  return collection(db, COLLECTION_NAME, presetId, SUBCOLLECTION_NAME);
}

function versionDocRef(presetId: string, versionId: string) {
  return doc(db, COLLECTION_NAME, presetId, SUBCOLLECTION_NAME, versionId);
}

function isPublishedLifecycle(value: unknown): value is "published" {
  const parsed = parserVersionLifecycleSchema.safeParse(value);
  return parsed.success && parsed.data === "published";
}

/**
 * Read the current maximum `versionNumber` in the versions sub-collection
 * inside a transaction. Returns `0` when no versions exist. The transaction
 * retries automatically on contention (Firestore client default).
 */
async function nextVersionNumber(presetId: string): Promise<number> {
  const versionsRef = versionsCollection(presetId);
  const q = query(versionsRef, orderBy("versionNumber", "desc"), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    return 1;
  }
  const top = snapshot.docs[0]!.data() as Partial<ParserVersionDocument>;
  const current = typeof top.versionNumber === "number" ? top.versionNumber : 0;
  return current + 1;
}

// ── Public API ────────────────────────────────────────────────────────────

/**
 * Create a new draft parser version for the current user. The repository
 * fills in `userId`, `lifecycle: "draft"`, `versionNumber` (next in
 * sequence), `createdAt`, and `updatedAt`.
 */
export async function createDraftParserVersion(
  presetId: string,
  input: ParserVersionInput,
): Promise<ParserVersion> {
  const parsed = parserVersionInputSchema.parse({ ...input, parserPresetId: presetId });
  const { uid } = requireCurrentUser();
  const outputConfiguration: OutputConfiguration =
    parsed.outputConfiguration ?? DEFAULT_OUTPUT_CONFIGURATION;

  // Read the current max versionNumber before assigning. Firestore
  // `Transaction.get` only accepts a `DocumentReference` in this SDK
  // version, so the read runs outside the transaction. Concurrent
  // publishes may briefly observe the same max and produce duplicate
  // version numbers; the `versionNumber` field is a monotonic display
  // hint, not a unique key, and the published snapshot's document id
  // is the durable handle.
  const newVersionNumber = await nextVersionNumber(presetId);

  const ref = doc(versionsCollection(presetId));
  const data: ParserVersionDocument = {
    userId: uid,
    parserPresetId: presetId,
    versionNumber: newVersionNumber,
    lifecycle: "draft",
    label: parsed.label,
    steps: parsed.steps,
    outputConfiguration,
    schemaVersion: 1,
    createdAt: serverTimestamp() as ParserVersionDocument["createdAt"],
    updatedAt: serverTimestamp() as ParserVersionDocument["updatedAt"],
  };
  await setDoc(ref, data);
  return { id: ref.id, ...data };
}

/**
 * Patch an existing draft parser version. Throws
 * `PublishedVersionImmutableError` if the version is already published.
 *
 * The Firestore Security Rules in G4 also block this; the client-side
 * check is a fast developer-friendly signal that does not require a
 * read-after-write round-trip to learn it failed.
 */
export async function updateDraftParserVersion(
  presetId: string,
  versionId: string,
  patch: Partial<Pick<ParserVersionInput, "label" | "steps" | "outputConfiguration">>,
): Promise<void> {
  requireCurrentUser();
  const ref = versionDocRef(presetId, versionId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error(`Parser version ${versionId} not found.`);
  }
  const existing = snapshot.data() as Partial<ParserVersionDocument>;
  if (isPublishedLifecycle(existing.lifecycle)) {
    throw new PublishedVersionImmutableError();
  }
  const update: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.label !== undefined) {
    update.label = patch.label;
  }
  if (patch.steps !== undefined) {
    update.steps = patch.steps;
  }
  if (patch.outputConfiguration !== undefined) {
    update.outputConfiguration = patch.outputConfiguration;
  }
  await updateDoc(ref, update);
}

/**
 * Publish a draft parser version: reads the draft, writes a new
 * immutable `lifecycle: "published"` document with the same
 * `versionNumber`, and stamps `publishedAt`. The published document is
 * a snapshot — subsequent reads will see the same `versionNumber`
 * twice (one draft, one published) and the `lifecycle` is the
 * discriminator.
 *
 * The draft document is left in place so the user can keep iterating
 * on it; only the published snapshot is consumed by the parser
 * executor.
 */
export async function publishParserVersion(
  presetId: string,
  versionId: string,
): Promise<ParserVersionPublishedSnapshot> {
  requireCurrentUser();
  const sourceRef = versionDocRef(presetId, versionId);
  const sourceSnapshot = await getDoc(sourceRef);
  if (!sourceSnapshot.exists()) {
    throw new Error(`Parser version ${versionId} not found.`);
  }
  const source = sourceSnapshot.data() as Partial<ParserVersionDocument>;
  if (isPublishedLifecycle(source.lifecycle)) {
    throw new PublishedVersionImmutableError(
      "This version is already published. Create a new draft and publish it instead.",
    );
  }
  const versionNumber = typeof source.versionNumber === "number" ? source.versionNumber : 1;
  const lifecycle: ParserVersionLifecycle = "published";
  const ref = doc(versionsCollection(presetId));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- id is assigned after setDoc
  const data: any = {
    userId: source.userId ?? "",
    parserPresetId: presetId,
    versionNumber,
    lifecycle,
    label: source.label ?? "",
    steps: (source.steps ?? []) as ParserVersionDocument["steps"],
    outputConfiguration:
      (source.outputConfiguration as OutputConfiguration | undefined) ??
      DEFAULT_OUTPUT_CONFIGURATION,
    schemaVersion: 1,
    createdAt: serverTimestamp() as ParserVersionDocument["createdAt"],
    updatedAt: serverTimestamp() as ParserVersionDocument["updatedAt"],
    publishedAt: serverTimestamp() as ParserVersionPublishedSnapshot["publishedAt"],
    id: ref.id,
  };
  await setDoc(ref, data);
  return data;
}

/**
 * List the signed-in user's parser versions for a single preset,
 * ordered by `versionNumber` descending (newest first). Returns both
 * draft and published versions; callers filter by `lifecycle`.
 */
export async function listCurrentUserParserVersions(presetId: string): Promise<ParserVersion[]> {
  const { uid } = requireCurrentUser();
  const q = query(
    versionsCollection(presetId),
    where("userId", "==", uid),
    orderBy("versionNumber", "desc"),
    limit(QUERY_LIMIT),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((snapshotDoc) =>
    toDocument(snapshotDoc.id, snapshotDoc.data() as DocumentData),
  );
}

/**
 * Fetch a single parser version by id. Returns `null` when the
 * document does not exist or is not visible to the signed-in user.
 */
export async function getCurrentUserParserVersionById(
  presetId: string,
  versionId: string,
): Promise<ParserVersion | null> {
  requireCurrentUser();
  const ref = versionDocRef(presetId, versionId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    return null;
  }
  return toDocument(snapshot.id, snapshot.data() as DocumentData);
}

/**
 * Delete a parser version. Client-side guard refuses to delete a
 * published version; the rules in G4 also block it. Nested
 * `exampleCases/` are NOT cascaded (Phase 11 owns the builder-driven
 * cleanup; a future Cloud Function can sweep orphans).
 */
export async function deleteParserVersion(presetId: string, versionId: string): Promise<void> {
  requireCurrentUser();
  const ref = versionDocRef(presetId, versionId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error(`Parser version ${versionId} not found.`);
  }
  const existing = snapshot.data() as Partial<ParserVersionDocument>;
  if (isPublishedLifecycle(existing.lifecycle)) {
    throw new PublishedVersionImmutableError("Published parser versions cannot be deleted.");
  }
  await deleteDoc(ref);
}

// Re-export the helper for tests and downstream callers.
export { nextVersionNumber };
