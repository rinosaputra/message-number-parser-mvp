import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  CollectionReference,
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  Query,
  QuerySnapshot,
  Timestamp,
} from "firebase/firestore";
import type { User } from "firebase/auth";

import {
  createDraftParserVersion,
  deleteParserVersion,
  getCurrentUserParserVersionById,
  listCurrentUserParserVersions,
  publishParserVersion,
  updateDraftParserVersion,
} from "@/features/parser-config/lib/firestore-parser-versions";
import { PublishedVersionImmutableError } from "@/features/parser-config/lib/parser-config.errors";
import type { ParserVersionInput } from "@/features/parser-config/types/parser-version";

// ── Test fixtures ─────────────────────────────────────────────────────────

function makeTimestamp(ms: number): Timestamp {
  return { toMillis: () => ms, toDate: () => new Date(ms) } as Timestamp;
}

function makeUser(uid: string, email = "u@example.com"): User {
  return { uid, email } as User;
}

const FIXED_NOW = 1_700_000_000_000;
const SERVER_TS = makeTimestamp(FIXED_NOW);

const SAMPLE_INPUT: ParserVersionInput = {
  parserPresetId: "preset-1",
  label: "v1",
  steps: [{ id: "s1", type: "SPLIT_ONCE", enabled: true, config: {} }],
  outputConfiguration: { table: { columns: [] } },
};

const {
  mockCollection,
  mockQuery,
  mockGetDocs,
  mockDoc,
  mockSetDoc,
  mockGetDoc,
  mockDeleteDoc,
  mockUpdateDoc,
  mockServerTimestamp,
  mockOrderBy,
  mockWhere,
  mockLimit,
} = vi.hoisted(() => {
  return {
    mockCollection: vi.fn(),
    mockQuery: vi.fn(),
    mockGetDocs: vi.fn(),
    mockDoc: vi.fn(),
    mockSetDoc: vi.fn(),
    mockGetDoc: vi.fn(),
    mockDeleteDoc: vi.fn(),
    mockUpdateDoc: vi.fn(),
    mockServerTimestamp: vi.fn(() => ({ __isServerTimestamp: true })),
    mockOrderBy: vi.fn((...args: unknown[]) => ({ __type: "orderBy", args })),
    mockWhere: vi.fn((...args: unknown[]) => ({ __type: "where", args })),
    mockLimit: vi.fn((n: number) => ({ __type: "limit", n })),
  };
});

vi.mock("firebase/firestore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("firebase/firestore")>();
  return {
    ...actual,
    collection: (...args: unknown[]) => mockCollection(...args),
    query: (...args: unknown[]) => mockQuery(...args),
    getDocs: (...args: unknown[]) => mockGetDocs(...args),
    doc: (...args: unknown[]) => mockDoc(...args),
    setDoc: (...args: unknown[]) => mockSetDoc(...args),
    getDoc: (...args: unknown[]) => mockGetDoc(...args),
    deleteDoc: (...args: unknown[]) => mockDeleteDoc(...args),
    updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
    serverTimestamp: () => mockServerTimestamp(),
    orderBy: (...args: unknown[]) => mockOrderBy(...args),
    where: (...args: unknown[]) => mockWhere(...args),
    limit: (n: number) => mockLimit(n),
  };
});

vi.mock("@/lib/firebase/firebase-auth", () => ({
  auth: { currentUser: null as User | null },
}));

vi.mock("@/lib/firebase/firestore", () => ({
  db: { __fake: true },
}));

import { auth } from "@/lib/firebase/firebase-auth";
import { db } from "@/lib/firebase/firestore";

// ── Helpers ───────────────────────────────────────────────────────────────

type AuthMock = { currentUser: User | null };
const authMock = auth as unknown as AuthMock;

function setCurrentUser(uid: string | null): void {
  if (uid === null) {
    authMock.currentUser = null;
  } else {
    authMock.currentUser = makeUser(uid);
  }
}

function makeDocSnapshot(id: string, data: DocumentData): DocumentSnapshot<DocumentData> {
  return {
    id,
    exists: () => true,
    data: () => data,
    get: (field: string) => (data as Record<string, unknown>)[field],
    metadata: { hasPendingWrites: false, fromCache: false },
  } as unknown as DocumentSnapshot<DocumentData>;
}

function makeDocSnapshotMissing(): DocumentSnapshot<DocumentData> {
  return {
    id: "missing",
    exists: () => false,
    data: () => undefined,
    get: () => undefined,
    metadata: { hasPendingWrites: false, fromCache: false },
  } as unknown as DocumentSnapshot<DocumentData>;
}

function makeQuerySnapshot(
  docs: { id: string; data: DocumentData }[],
): QuerySnapshot<DocumentData> {
  const docSnapshots = docs.map((d) => makeDocSnapshot(d.id, d.data));
  return {
    docs: docSnapshots,
    empty: docSnapshots.length === 0,
    size: docSnapshots.length,
    forEach: (cb: (d: DocumentSnapshot<DocumentData>) => void) => docSnapshots.forEach(cb),
    metadata: { hasPendingWrites: false, fromCache: false },
  } as unknown as QuerySnapshot<DocumentData>;
}

const FAKE_COLLECTION = { __id: "versions" } as unknown as CollectionReference<DocumentData>;
const FAKE_QUERY = { __isQuery: true } as unknown as Query<DocumentData>;
const FAKE_DOC_REF = { id: "version-id-1" } as unknown as DocumentReference<DocumentData>;

// ── Tests ─────────────────────────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createDraftParserVersion", () => {
  it("derives userId, assigns versionNumber=1 when the sub-collection is empty", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(makeQuerySnapshot([]));
    mockSetDoc.mockResolvedValue(undefined);

    const result = await createDraftParserVersion("preset-1", SAMPLE_INPUT);

    expect(mockCollection).toHaveBeenCalledWith(db, "parserPresets", "preset-1", "versions");
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect(written.userId).toBe("uid-abc");
    expect(written.parserPresetId).toBe("preset-1");
    expect(written.versionNumber).toBe(1);
    expect(written.lifecycle).toBe("draft");
    expect(written.label).toBe("v1");
    expect(written.steps).toEqual(SAMPLE_INPUT.steps);
    expect(written.schemaVersion).toBe(1);
    expect(written.createdAt).toEqual({ __isServerTimestamp: true });
    expect(written.updatedAt).toEqual({ __isServerTimestamp: true });

    expect(result.id).toBe("version-id-1");
    expect(result.userId).toBe("uid-abc");
  });

  it("assigns versionNumber = max + 1 when prior versions exist", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(
      makeQuerySnapshot([
        {
          id: "v-old",
          data: {
            versionNumber: 3,
          },
        },
      ]),
    );
    mockSetDoc.mockResolvedValue(undefined);

    const result = await createDraftParserVersion("preset-1", SAMPLE_INPUT);

    expect(result.versionNumber).toBe(4);
  });

  it("uses default outputConfiguration when input omits it", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDocs.mockResolvedValue(makeQuerySnapshot([]));
    mockSetDoc.mockResolvedValue(undefined);

    const { outputConfiguration: _drop, ...withoutOutput } = SAMPLE_INPUT;
    void _drop;
    await createDraftParserVersion("preset-1", withoutOutput);

    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect(written.outputConfiguration).toEqual({ table: { columns: [] } });
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(createDraftParserVersion("preset-1", SAMPLE_INPUT)).rejects.toThrow(
      /signed[\s-]in/i,
    );
    expect(mockSetDoc).not.toHaveBeenCalled();
  });
});

describe("updateDraftParserVersion", () => {
  it("patches a draft version with updatedAt", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 1,
        lifecycle: "draft",
        label: "v1",
        steps: [],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );
    mockUpdateDoc.mockResolvedValue(undefined);

    await updateDraftParserVersion("preset-1", "v-1", { label: "v1-renamed" });

    expect(mockDoc).toHaveBeenCalledWith(db, "parserPresets", "preset-1", "versions", "v-1");
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const updateArgs = mockUpdateDoc.mock.calls[0]!;
    const patch = updateArgs[1] as DocumentData;
    expect(patch.label).toBe("v1-renamed");
    expect(patch.updatedAt).toEqual({ __isServerTimestamp: true });
  });

  it("throws PublishedVersionImmutableError when the version is already published", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 1,
        lifecycle: "published",
        label: "v1",
        steps: [],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
        publishedAt: SERVER_TS,
      }),
    );

    await expect(
      updateDraftParserVersion("preset-1", "v-1", { label: "no" }),
    ).rejects.toBeInstanceOf(PublishedVersionImmutableError);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("throws when the version does not exist", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    await expect(updateDraftParserVersion("preset-1", "missing", { label: "x" })).rejects.toThrow(
      /not found/i,
    );
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(updateDraftParserVersion("preset-1", "v-1", { label: "x" })).rejects.toThrow(
      /signed[\s-]in/i,
    );
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});

describe("publishParserVersion", () => {
  it("writes a new published snapshot with the same versionNumber", async () => {
    setCurrentUser("uid-1");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc
      .mockReturnValueOnce(FAKE_DOC_REF)
      .mockReturnValueOnce({ id: "published-id" } as DocumentReference<DocumentData>);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 2,
        lifecycle: "draft",
        label: "v2",
        steps: [{ id: "s1", type: "TRIM", enabled: true, config: {} }],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );
    mockSetDoc.mockResolvedValue(undefined);

    const published = await publishParserVersion("preset-1", "v-1");

    expect(published.id).toBe("published-id");
    expect(published.lifecycle).toBe("published");
    expect(published.versionNumber).toBe(2);
    expect(published.publishedAt).toEqual({ __isServerTimestamp: true });
    expect(published.label).toBe("v2");
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
  });

  it("throws PublishedVersionImmutableError when the source is already published", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 1,
        lifecycle: "published",
        label: "v1",
        steps: [],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
        publishedAt: SERVER_TS,
      }),
    );

    await expect(publishParserVersion("preset-1", "v-1")).rejects.toBeInstanceOf(
      PublishedVersionImmutableError,
    );
    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it("throws when the source version does not exist", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    await expect(publishParserVersion("preset-1", "missing")).rejects.toThrow(/not found/i);
    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(publishParserVersion("preset-1", "v-1")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});

describe("listCurrentUserParserVersions", () => {
  it("queries the versions sub-collection with userId + versionNumber desc + limit(100)", async () => {
    setCurrentUser("uid-xyz");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockWhere.mockImplementation((...args: unknown[]) => ({ __type: "where", args }));
    mockOrderBy.mockImplementation((...args: unknown[]) => ({ __type: "orderBy", args }));
    mockLimit.mockImplementation((n: number) => ({ __type: "limit", n }));
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(makeQuerySnapshot([]));

    const list = await listCurrentUserParserVersions("preset-1");

    expect(list).toEqual([]);
    expect(mockCollection).toHaveBeenCalledWith(db, "parserPresets", "preset-1", "versions");
    expect(mockWhere).toHaveBeenCalledWith("userId", "==", "uid-xyz");
    expect(mockOrderBy).toHaveBeenCalledWith("versionNumber", "desc");
    expect(mockLimit).toHaveBeenCalledWith(100);
    expect(mockGetDocs).toHaveBeenCalledWith(FAKE_QUERY);
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(listCurrentUserParserVersions("preset-1")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockGetDocs).not.toHaveBeenCalled();
  });
});

describe("getCurrentUserParserVersionById", () => {
  it("returns null for a missing document", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    const result = await getCurrentUserParserVersionById("preset-1", "missing");

    expect(result).toBeNull();
    expect(mockDoc).toHaveBeenCalledWith(db, "parserPresets", "preset-1", "versions", "missing");
  });

  it("returns the version with id attached when found", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 1,
        lifecycle: "draft",
        label: "v1",
        steps: [],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );

    const result = await getCurrentUserParserVersionById("preset-1", "v-1");

    expect(result).not.toBeNull();
    expect(result!.id).toBe("v-1");
    expect(result!.lifecycle).toBe("draft");
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(getCurrentUserParserVersionById("preset-1", "x")).rejects.toThrow(
      /signed[\s-]in/i,
    );
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});

describe("deleteParserVersion", () => {
  it("calls deleteDoc for a draft version", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 1,
        lifecycle: "draft",
        label: "v1",
        steps: [],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );
    mockDeleteDoc.mockResolvedValue(undefined);

    await deleteParserVersion("preset-1", "v-1");

    expect(mockDeleteDoc).toHaveBeenCalledWith(FAKE_DOC_REF);
  });

  it("throws PublishedVersionImmutableError when the version is published", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("v-1", {
        userId: "uid-1",
        parserPresetId: "preset-1",
        versionNumber: 1,
        lifecycle: "published",
        label: "v1",
        steps: [],
        outputConfiguration: { table: { columns: [] } },
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
        publishedAt: SERVER_TS,
      }),
    );

    await expect(deleteParserVersion("preset-1", "v-1")).rejects.toBeInstanceOf(
      PublishedVersionImmutableError,
    );
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });

  it("throws when the version does not exist", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    await expect(deleteParserVersion("preset-1", "missing")).rejects.toThrow(/not found/i);
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(deleteParserVersion("preset-1", "v-1")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});
