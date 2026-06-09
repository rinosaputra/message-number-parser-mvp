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
  addExampleCase,
  deleteExampleCase,
  listExampleCases,
  updateExampleCase,
} from "@/features/parser-config/lib/firestore-example-cases";
import type { ExampleCaseInput } from "@/features/parser-config/types/example-case";

// ── Test fixtures ─────────────────────────────────────────────────────────

function makeTimestamp(ms: number): Timestamp {
  return { toMillis: () => ms, toDate: () => new Date(ms) } as Timestamp;
}

function makeUser(uid: string, email = "u@example.com"): User {
  return { uid, email } as User;
}

const FIXED_NOW = 1_700_000_000_000;
const SERVER_TS = makeTimestamp(FIXED_NOW);

const SAMPLE_INPUT: ExampleCaseInput = {
  name: "H1 minimal",
  rawInput: "H1=1234 5",
  expectedAggregatedRows: [{ value: "1234", breakdown: [], quantity: 5 }],
  expectedAtomicItems: 1,
  expectedTotalQuantity: 5,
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

const FAKE_COLLECTION = { __id: "exampleCases" } as unknown as CollectionReference<DocumentData>;
const FAKE_QUERY = { __isQuery: true } as unknown as Query<DocumentData>;
const FAKE_DOC_REF = { id: "case-id-1" } as unknown as DocumentReference<DocumentData>;

// ── Tests ─────────────────────────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

describe("addExampleCase", () => {
  it("derives userId and writes the case under versions/exampleCases", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockSetDoc.mockResolvedValue(undefined);

    const result = await addExampleCase("preset-1", "v-1", SAMPLE_INPUT);

    expect(mockCollection).toHaveBeenCalledWith(
      db,
      "parserPresets",
      "preset-1",
      "versions",
      "v-1",
      "exampleCases",
    );
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect(written.userId).toBe("uid-abc");
    expect(written.name).toBe(SAMPLE_INPUT.name);
    expect(written.rawInput).toBe(SAMPLE_INPUT.rawInput);
    expect(written.expectedAggregatedRows).toEqual(SAMPLE_INPUT.expectedAggregatedRows);
    expect(written.expectedAtomicItems).toBe(1);
    expect(written.expectedTotalQuantity).toBe(5);
    expect(written.schemaVersion).toBe(1);
    expect(written.createdAt).toEqual({ __isServerTimestamp: true });
    expect(written.updatedAt).toEqual({ __isServerTimestamp: true });

    expect(result.id).toBe("case-id-1");
  });

  it("omits the optional fields when not provided", async () => {
    setCurrentUser("uid-abc");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockSetDoc.mockResolvedValue(undefined);

    await addExampleCase("preset-1", "v-1", {
      name: "minimal",
      rawInput: "H1=x",
      expectedAggregatedRows: [],
    });

    const writeArgs = mockSetDoc.mock.calls[0]!;
    const written = writeArgs[1] as DocumentData;
    expect("expectedAtomicItems" in written).toBe(false);
    expect("expectedTotalQuantity" in written).toBe(false);
  });

  it("rejects invalid input before calling Firestore", async () => {
    setCurrentUser("uid-abc");
    await expect(
      addExampleCase("preset-1", "v-1", { ...SAMPLE_INPUT, name: "" }),
    ).rejects.toThrow();
    expect(mockSetDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(addExampleCase("preset-1", "v-1", SAMPLE_INPUT)).rejects.toThrow(/signed[\s-]in/i);
    expect(mockSetDoc).not.toHaveBeenCalled();
  });
});

describe("listExampleCases", () => {
  it("queries with where('userId','==',uid) + orderBy('createdAt','asc') + limit(100)", async () => {
    setCurrentUser("uid-xyz");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockWhere.mockImplementation((...args: unknown[]) => ({ __type: "where", args }));
    mockOrderBy.mockImplementation((...args: unknown[]) => ({ __type: "orderBy", args }));
    mockLimit.mockImplementation((n: number) => ({ __type: "limit", n }));
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(makeQuerySnapshot([]));

    const list = await listExampleCases("preset-1", "v-1");

    expect(list).toEqual([]);
    expect(mockCollection).toHaveBeenCalledWith(
      db,
      "parserPresets",
      "preset-1",
      "versions",
      "v-1",
      "exampleCases",
    );
    expect(mockWhere).toHaveBeenCalledWith("userId", "==", "uid-xyz");
    expect(mockOrderBy).toHaveBeenCalledWith("createdAt", "asc");
    expect(mockLimit).toHaveBeenCalledWith(100);
    expect(mockGetDocs).toHaveBeenCalledWith(FAKE_QUERY);
  });

  it("returns cases mapped from the snapshot with id attached", async () => {
    setCurrentUser("uid-1");
    mockCollection.mockReturnValue(FAKE_COLLECTION);
    mockQuery.mockReturnValue(FAKE_QUERY);
    mockGetDocs.mockResolvedValue(
      makeQuerySnapshot([
        {
          id: "case-1",
          data: {
            userId: "uid-1",
            name: "T1",
            rawInput: "H1=",
            expectedAggregatedRows: [],
            schemaVersion: 1,
            createdAt: SERVER_TS,
            updatedAt: SERVER_TS,
          },
        },
      ]),
    );

    const list = await listExampleCases("preset-1", "v-1");

    expect(list).toHaveLength(1);
    expect(list[0]!.id).toBe("case-1");
    expect(list[0]!.name).toBe("T1");
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(listExampleCases("preset-1", "v-1")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockGetDocs).not.toHaveBeenCalled();
  });
});

describe("updateExampleCase", () => {
  it("patches the case with updatedAt when it exists", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(
      makeDocSnapshot("case-1", {
        userId: "uid-1",
        name: "T1",
        rawInput: "H1=",
        expectedAggregatedRows: [],
        schemaVersion: 1,
        createdAt: SERVER_TS,
        updatedAt: SERVER_TS,
      }),
    );
    mockUpdateDoc.mockResolvedValue(undefined);

    await updateExampleCase("preset-1", "v-1", "case-1", { name: "Renamed" });

    expect(mockDoc).toHaveBeenCalledWith(
      db,
      "parserPresets",
      "preset-1",
      "versions",
      "v-1",
      "exampleCases",
      "case-1",
    );
    const updateArgs = mockUpdateDoc.mock.calls[0]!;
    const patch = updateArgs[1] as DocumentData;
    expect(patch.name).toBe("Renamed");
    expect(patch.updatedAt).toEqual({ __isServerTimestamp: true });
  });

  it("throws when the case does not exist", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockGetDoc.mockResolvedValue(makeDocSnapshotMissing());

    await expect(updateExampleCase("preset-1", "v-1", "missing", { name: "x" })).rejects.toThrow(
      /not found/i,
    );
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(updateExampleCase("preset-1", "v-1", "case-1", { name: "x" })).rejects.toThrow(
      /signed[\s-]in/i,
    );
    expect(mockGetDoc).not.toHaveBeenCalled();
  });
});

describe("deleteExampleCase", () => {
  it("calls deleteDoc with the exampleCases path", async () => {
    setCurrentUser("uid-1");
    mockDoc.mockReturnValue(FAKE_DOC_REF);
    mockDeleteDoc.mockResolvedValue(undefined);

    await deleteExampleCase("preset-1", "v-1", "case-9");

    expect(mockDoc).toHaveBeenCalledWith(
      db,
      "parserPresets",
      "preset-1",
      "versions",
      "v-1",
      "exampleCases",
      "case-9",
    );
    expect(mockDeleteDoc).toHaveBeenCalledWith(FAKE_DOC_REF);
  });

  it("throws FirestoreAuthError when currentUser is null", async () => {
    setCurrentUser(null);
    await expect(deleteExampleCase("preset-1", "v-1", "case-9")).rejects.toThrow(/signed[\s-]in/i);
    expect(mockDeleteDoc).not.toHaveBeenCalled();
  });
});
