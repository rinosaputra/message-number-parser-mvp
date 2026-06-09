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
  createParserPreset,
  deleteCurrentUserParserPreset,
  getCurrentUserParserPresetById,
  listCurrentUserParserPresets,
  renameParserPreset,
} from "@/features/parser-config/lib/firestore-parser-presets";
import type { ParserPresetInput } from "@/features/parser-config/types/parser-preset";

// ── Test fixtures ─────────────────────────────────────────────────────────

function makeTimestamp(ms: number): Timestamp {
  return { toMillis: () => ms, toDate: () => new Date(ms) } as Timestamp;
}

function makeUser(uid: string, email = "u@example.com"): User {
  return { uid, email } as User;
}

const FIXED_NOW = 1_700_000_000_000;
const SERVER_TS = makeTimestamp(FIXED_NOW);

const SAMPLE_INPUT: ParserPresetInput = {
  name: "Lotto 4D",
  description: "Lotto 4D parser",
  builtIn: false,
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

const FAKE_COLLECTION = { __id: "parserPresets" } as unknown as CollectionReference<DocumentData>;
const FAKE_QUERY = { __isQuery: true } as unknown as Query<DocumentData>;
const FAKE_DOC_REF = { id: "auto-id-1" } as unknown as DocumentReference<DocumentData>;

// ── Tests ─────────────────────────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createParserPreset", () => {
  it("derives userId from auth.currentUser.uid and writes a non-built-in preset", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockSetDoc.mockResolvedValue(undefined);

    const result = await createParserPreset(SAMPLE_INPUT);

    expect(mockCollection).toHaveBeenCalledWith(db, "parserPresets");
    expect(mockDoc).toHaveBeenCalledWith(FAKE_COLLECTION);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);

    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect(written.userId).toBe("uid-abc");
    expect(written.name).toBe(SAMPLE_INPUT.name);
    expect(written.description).toBe(SAMPLE_INPUT.description);
    expect(written.builtIn).toBe(false);
    expect(written.schemaVersion).toBe(1);
    expect(written.createdAt).toEqual({ __isServerTimestamp: true });
    expect(written.updatedAt).toEqual({ __isServerTimestamp: true });

    expect(result.id).toBe("auto-id-1");
    expect(result.userId).toBe("uid-abc");
  });

  it("forces builtIn to false even when the input says true", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockSetDoc.mockResolvedValue(undefined);

    await createParserPreset({ name: "Pretend Built-in", builtIn: true });

    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect(written.builtIn).toBe(false);
  });

  it("omits the description field when not provided", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockSetDoc.mockResolvedValue(undefined);

    await createParserPreset({ name: "Minimal", builtIn: false });

    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect("description" in written).toBe(false);
  });

  it("rejects invalid input (empty name) before calling Firestore", async () => {
    setCurrentUser("uid-abc");
    await expect(createParserPreset({ name: "", builtIn: false })).rejects.toThrow();
    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(createParserPreset(SAMPLE_INPUT)).rejects.toThrow(/signed[\s-]in/i);
    expect(mockSetDoc).not.toHaveBeenCalled();
  });
});

describe("renameParserPreset", () => {
  it("patches name + updatedAt on the preset document", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockUpdateDoc.mockResolvedValue(undefined);

    await renameParserPreset("preset-1", "Renamed");

    expect(mockDoc).toHaveBeenCalledWith(db, "parserPresets", "preset-1");
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const updateArgs = mockUpdateDoc.mock.calls[0]!;
    const patch = updateArgs[1] as DocumentData;
    expect(patch.name).toBe("Renamed");
    expect(patch.updatedAt).toEqual({ __isServerTimestamp: true });
  });

  it("rejects empty names before calling Firestore", async () => {
    setCurrentUser("uid-1");
    await expect(renameParserPreset("preset-1", "   ")).rejects.toThrow(/not be empty/i);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(renameParserPreset("preset-1", "x")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });
});

describe("listCurrentUserParserPresets", () => {
  it("queries with where('userId','==',uid) + orderBy('createdAt','desc') + limit(50)", async () => {
    setCurrentUser("uid-xyz");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockWhere.mockImplementation((...args: unknown[]) => ({ __type: "where", args }));
    mockOrderBy.mockImplementation((...args: unknown[]) => ({ __type: "orderBy", args }));
    mockLimit.mockImplementation((n: number) => ({ __type: "limit", n }));
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(makeQuerySnapshot([]));

    const list = await listCurrentUserParserPresets();

    expect(list).toEqual([]);
    expect(mockCollection).toHaveBeenCalledWith(db, "parserPresets");
    expect(mockWhere).toHaveBeenCalledWith("userId", "==", "uid-xyz");
    expect(mockOrderBy).toHaveBeenCalledWith("createdAt", "desc");
    expect(mockLimit).toHaveBeenCalledWith(50);
    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(mockGetDocs).toHaveBeenCalledWith(FAKE_QUERY);
  });

  it("returns presets mapped from the snapshot with id attached", async () => {
    setCurrentUser("uid-1");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockQuery.mockReturnValue(FAKE_QUERY);

    const docs = [
      {
        id: "doc-1",
        data: {
          userId: "uid-1",
          name: "T1",
          builtIn: false,
          schemaVersion: 1,
          createdAt: SERVER_TS,
          updatedAt: SERVER_TS,
        },
      },
    ];
    mockGetDocs.mockResolvedValue(makeQuerySnapshot(docs));

    const list = await listCurrentUserParserPresets();

    expect(list).toHaveLength(1);
    expect(list[0]!.id).toBe("doc-1");
    expect(list[0]!.name).toBe("T1");
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(listCurrentUserParserPresets()).rejects.toThrow(/signed[\s-]in/i);
    expect(mockGetDocs).not.toHaveBeenCalled();
  });
});

describe("getCurrentUserParserPresetById", () => {
  it("returns null for a missing document", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    const result = await getCurrentUserParserPresetById("missing-id");

    expect(result).toBeNull();
    expect(mockDoc).toHaveBeenCalledWith(db, "parserPresets", "missing-id");
  });

  it("returns the preset with id attached when found", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("doc-1", {
        userId: "uid-1",
        name: "T1",
        builtIn: false,
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );

    const result = await getCurrentUserParserPresetById("doc-1");

    expect(result).not.toBeNull();
    expect(result!.id).toBe("doc-1");
    expect(result!.userId).toBe("uid-1");
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(getCurrentUserParserPresetById("x")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});

describe("deleteCurrentUserParserPreset", () => {
  it("calls deleteDoc with the parserPresets collection and the id", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockDeleteDoc.mockResolvedValue(undefined);

    await deleteCurrentUserParserPreset("doc-9");

    expect(mockDoc).toHaveBeenCalledWith(db, "parserPresets", "doc-9");
    expect(mockDeleteDoc).toHaveBeenCalledWith(FAKE_DOC_REF);
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(deleteCurrentUserParserPreset("x")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });
});
