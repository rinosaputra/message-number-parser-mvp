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
  createParsingRecord,
  deleteCurrentUserParsingRecord,
  FirestoreAuthError,
  getCurrentUserParsingRecordById,
  listCurrentUserParsingRecords,
} from "@/features/parsing-history/lib/firestore-parsing-records";
import type { ParsingRecordInput } from "@/features/parsing-history/types/parsing-record";

// ── Test fixtures ─────────────────────────────────────────────────────────

function makeTimestamp(ms: number): Timestamp {
  return { toMillis: () => ms, toDate: () => new Date(ms) } as Timestamp;
}

function makeUser(uid: string, email = "u@example.com"): User {
  return { uid, email } as User;
}

const FIXED_NOW = 1_700_000_000_000;
const SERVER_TS = makeTimestamp(FIXED_NOW);

const SAMPLE_INPUT: ParsingRecordInput = {
  title: "H1 — 2024-01-01 12:00",
  code: "H1",
  rawInput: "H1=\n07x4 07x5",
  summary: {
    code: "H1",
    sourceRows: 1,
    extractedGroups: 1,
    atomicItems: 2,
    totalQuantity: 9,
    warnings: 0,
  },
  rawGroups: [{ value: "07", breakdown: [4, 5], quantity: 9 }],
  aggregatedRows: [{ value: "07", breakdown: [4, 5], quantity: 9 }],
  trace: [{ rowIndex: 0, rawRow: "07x4 07x5", groups: ["07"] }],
  warnings: 0,
};

const {
  mockCollection,
  mockQuery,
  mockGetDocs,
  mockDoc,
  mockSetDoc,
  mockGetDoc,
  mockDeleteDoc,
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

const FAKE_COLLECTION = { __id: "parsingRecords" } as unknown as CollectionReference<DocumentData>;
const FAKE_QUERY = { __isQuery: true } as unknown as Query<DocumentData>;
const FAKE_DOC_REF = { id: "auto-id-1" } as unknown as DocumentReference<DocumentData>;

// ── Tests ─────────────────────────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

describe("FirestoreAuthError", () => {
  it("has a friendly developer message", () => {
    const err = new FirestoreAuthError();
    expect(err.name).toBe("FirestoreAuthError");
    expect(err.message).toMatch(/signed[\s-]in/i);
  });
});

describe("createParsingRecord", () => {
  it("derives userId from auth.currentUser.uid and writes the record", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockSetDoc.mockResolvedValue(undefined);

    const result = await createParsingRecord(SAMPLE_INPUT);

    expect(mockCollection).toHaveBeenCalledWith(db, "parsingRecords");
    expect(mockDoc).toHaveBeenCalledWith(FAKE_COLLECTION);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);

    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect(written.userId).toBe("uid-abc");
    expect(written.title).toBe(SAMPLE_INPUT.title);
    expect(written.code).toBe(SAMPLE_INPUT.code);
    expect(written.createdAt).toEqual({ __isServerTimestamp: true });
    expect(written.updatedAt).toEqual({ __isServerTimestamp: true });

    expect(result.id).toBe("auto-id-1");
    expect(result.userId).toBe("uid-abc");
    expect(result.title).toBe(SAMPLE_INPUT.title);
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(createParsingRecord(SAMPLE_INPUT)).rejects.toBeInstanceOf(FirestoreAuthError);
    expect(mockSetDoc).not.toHaveBeenCalled();
  });
});

describe("listCurrentUserParsingRecords", () => {
  it("queries with where('userId','==',uid) + orderBy('createdAt','desc') + limit(50)", async () => {
    setCurrentUser("uid-xyz");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockWhere.mockImplementation((...args: unknown[]) => ({ __type: "where", args }));
    mockOrderBy.mockImplementation((...args: unknown[]) => ({ __type: "orderBy", args }));
    mockLimit.mockImplementation((n: number) => ({ __type: "limit", n }));
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(makeQuerySnapshot([]));

    const list = await listCurrentUserParsingRecords();

    expect(list).toEqual([]);
    expect(mockCollection).toHaveBeenCalledWith(db, "parsingRecords");
    expect(mockWhere).toHaveBeenCalledWith("userId", "==", "uid-xyz");
    expect(mockOrderBy).toHaveBeenCalledWith("createdAt", "desc");
    expect(mockLimit).toHaveBeenCalledWith(50);
    expect(mockQuery).toHaveBeenCalledTimes(1);
    expect(mockGetDocs).toHaveBeenCalledWith(FAKE_QUERY);
  });

  it("returns records mapped from the snapshot", async () => {
    setCurrentUser("uid-1");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockQuery.mockReturnValue(FAKE_QUERY);

    const docs = [
      {
        id: "doc-1",
        data: {
          userId: "uid-1",
          title: "T1",
          code: "H1",
          rawInput: "H1=",
          summary: SAMPLE_INPUT.summary,
          rawGroups: [],
          aggregatedRows: [],
          trace: [],
          warnings: 0,
          createdAt: SERVER_TS,
          updatedAt: SERVER_TS,
        },
      },
    ];
    mockGetDocs.mockResolvedValue(makeQuerySnapshot(docs));

    const list = await listCurrentUserParsingRecords();

    expect(list).toHaveLength(1);
    expect(list[0]!.id).toBe("doc-1");
    expect(list[0]!.userId).toBe("uid-1");
    expect(list[0]!.title).toBe("T1");
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(listCurrentUserParsingRecords()).rejects.toBeInstanceOf(FirestoreAuthError);
    expect(mockGetDocs).not.toHaveBeenCalled();
  });
});

describe("getCurrentUserParsingRecordById", () => {
  it("returns null for a missing document", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    const result = await getCurrentUserParsingRecordById("missing-id");

    expect(result).toBeNull();
    expect(mockDoc).toHaveBeenCalledWith(db, "parsingRecords", "missing-id");
  });

  it("returns the record with id attached when found", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("doc-1", {
        userId: "uid-1",
        title: "T1",
        code: "H1",
        rawInput: "H1=",
        summary: SAMPLE_INPUT.summary,
        rawGroups: [],
        aggregatedRows: [],
        trace: [],
        warnings: 0,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );

    const result = await getCurrentUserParsingRecordById("doc-1");

    expect(result).not.toBeNull();
    expect(result!.id).toBe("doc-1");
    expect(result!.userId).toBe("uid-1");
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(getCurrentUserParsingRecordById("x")).rejects.toBeInstanceOf(FirestoreAuthError);
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});

describe("deleteCurrentUserParsingRecord", () => {
  it("calls deleteDoc with the parsingRecords collection and the id", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockDeleteDoc.mockResolvedValue(undefined);

    await deleteCurrentUserParsingRecord("doc-9");

    expect(mockDoc).toHaveBeenCalledWith(db, "parsingRecords", "doc-9");
    expect(mockDeleteDoc).toHaveBeenCalledWith(FAKE_DOC_REF);
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(deleteCurrentUserParsingRecord("x")).rejects.toBeInstanceOf(FirestoreAuthError);
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });
});
