/**
 * Phase 9 Group 5 — Firestore Security Rules tests for
 * `/parserPresets/{presetId}/versions/{versionId}/exampleCases/{caseId}`.
 *
 * Runs against the local Firebase Emulator Suite (Auth + Firestore).
 * Start emulators first: `npm run firebase:emulators`.
 * Then run: `npm run test:rules`.
 */

/// <reference types="node" />
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const PROJECT_ID = "message-number-parser";

let testEnv: RulesTestEnvironment;

const RULES_PATH = resolve(__dirname, "..", "..", "..", "..", "firestore.rules");

const PRESET_ID = "preset-1";
const VERSION_ID = "version-1";
const CASE_ID = "case-1";

const USER_A = { uid: "user-a" };
const USER_B = { uid: "user-b" };

function baseCaseFields(uid: string) {
  return {
    userId: uid,
    parserPresetId: PRESET_ID,
    parserVersionId: VERSION_ID,
    name: "H1 sample",
    rawInput: "H1=1,2,3",
    expectedAggregatedRows: [{ value: "1", breakdown: [1], quantity: 1 }],
    expectedAtomicItems: 1,
    expectedTotalQuantity: 1,
    schemaVersion: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync(RULES_PATH, "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  // Seed the parent preset and version so the example-cases sub-collection
  // has a valid ancestor chain.
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "parserPresets", PRESET_ID), {
      userId: USER_A.uid,
      name: "Seed",
      code: "H1",
      builtIn: false,
      draftVersionId: null,
      publishedVersionId: null,
      schemaVersion: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID), {
      userId: USER_A.uid,
      parserPresetId: PRESET_ID,
      lifecycle: "draft",
      versionNumber: 1,
      label: "v1",
      notes: "",
      transformationSteps: [{ id: "step-1", type: "trim", enabled: true, config: {} }],
      outputConfiguration: {
        columns: [],
        density: "comfortable",
        showGrouping: true,
      },
      schemaVersion: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
});

function caseRef(uid: string) {
  const ctx = testEnv.authenticatedContext(uid);
  return doc(
    ctx.firestore(),
    "parserPresets",
    PRESET_ID,
    "versions",
    VERSION_ID,
    "exampleCases",
    CASE_ID,
  );
}

function anonCaseRef() {
  return doc(
    testEnv.unauthenticatedContext().firestore(),
    "parserPresets",
    PRESET_ID,
    "versions",
    VERSION_ID,
    "exampleCases",
    CASE_ID,
  );
}

describe("exampleCases security rules", () => {
  it("denies unauthenticated reads", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    await assertFails(getDoc(anonCaseRef()));
  });

  it("denies reads by a non-owner", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    await assertFails(getDoc(caseRef(USER_B.uid)));
  });

  it("allows the owner to read their own case", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    await assertSucceeds(getDoc(caseRef(USER_A.uid)));
  });

  it("denies creation when userId does not match auth.uid", async () => {
    const ref = caseRef(USER_A.uid);
    await assertFails(setDoc(ref, baseCaseFields(USER_B.uid)));
  });

  it("denies creation when schemaVersion is not 1", async () => {
    const ref = caseRef(USER_A.uid);
    await assertFails(
      setDoc(ref, {
        ...baseCaseFields(USER_A.uid),
        schemaVersion: 2,
      }),
    );
  });

  it("denies creation when createdAt is not a server timestamp", async () => {
    const ref = caseRef(USER_A.uid);
    await assertFails(
      setDoc(ref, {
        ...baseCaseFields(USER_A.uid),
        createdAt: new Date() as unknown as ReturnType<typeof serverTimestamp>,
      }),
    );
  });

  it("allows creation with empty name (rules only require is string)", async () => {
    const ref = caseRef(USER_A.uid);
    await assertSucceeds(
      setDoc(ref, {
        ...baseCaseFields(USER_A.uid),
        name: "",
      }),
    );
  });

  it("allows creation with empty rawInput (rules only require is string)", async () => {
    const ref = caseRef(USER_A.uid);
    await assertSucceeds(
      setDoc(ref, {
        ...baseCaseFields(USER_A.uid),
        rawInput: "",
      }),
    );
  });

  it("allows the owner to create a valid case", async () => {
    const ref = caseRef(USER_A.uid);
    await assertSucceeds(setDoc(ref, baseCaseFields(USER_A.uid)));
  });

  it("denies updates that change userId", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_A.uid);
    await assertFails(updateDoc(ref, { userId: USER_B.uid }));
  });

  it("denies updates that change schemaVersion", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_A.uid);
    await assertFails(updateDoc(ref, { schemaVersion: 2 }));
  });

  it("denies updates that change createdAt", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_A.uid);
    await assertFails(
      updateDoc(ref, {
        createdAt: serverTimestamp(),
      }),
    );
  });

  it("denies updates by a non-owner", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_B.uid);
    await assertFails(updateDoc(ref, { name: "hijack" }));
  });

  it("allows the owner to update mutable fields and refresh updatedAt", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_A.uid);
    await assertSucceeds(
      updateDoc(ref, {
        name: "Renamed",
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("denies delete by a non-owner", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_B.uid);
    await assertFails(deleteDoc(ref));
  });

  it("allows the owner to delete their case", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(
          context.firestore(),
          "parserPresets",
          PRESET_ID,
          "versions",
          VERSION_ID,
          "exampleCases",
          CASE_ID,
        ),
        baseCaseFields(USER_A.uid),
      );
    });
    const ref = caseRef(USER_A.uid);
    await assertSucceeds(deleteDoc(ref));
  });
});
