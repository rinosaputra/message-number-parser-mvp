/**
 * Phase 9 Group 5 — Firestore Security Rules tests for
 * `/parserPresets/{presetId}/versions/{versionId}`.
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

const USER_A = { uid: "user-a" };
const USER_B = { uid: "user-b" };

function minimalTransformationStep() {
  return {
    id: "step-1",
    type: "trim",
    enabled: true,
    config: {},
  };
}

function baseVersionFields(uid: string, lifecycle: "draft" | "published") {
  return {
    userId: uid,
    parserPresetId: PRESET_ID,
    lifecycle,
    versionNumber: 1,
    label: "v1",
    notes: "",
    transformationSteps: [minimalTransformationStep()],
    outputConfiguration: {
      columns: [],
      density: "comfortable",
      showGrouping: true,
    },
    schemaVersion: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...(lifecycle === "published" ? { publishedAt: serverTimestamp() } : {}),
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
  // Seed a parent preset owned by USER_A so the versions sub-collection has
  // a valid parent.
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
  });
});

function versionRef(uid: string) {
  const ctx = testEnv.authenticatedContext(uid);
  return doc(ctx.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID);
}

function anonVersionRef() {
  return doc(
    testEnv.unauthenticatedContext().firestore(),
    "parserPresets",
    PRESET_ID,
    "versions",
    VERSION_ID,
  );
}

describe("parserVersions security rules", () => {
  it("denies unauthenticated reads", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    await assertFails(getDoc(anonVersionRef()));
  });

  it("denies reads by a non-owner", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    await assertFails(getDoc(versionRef(USER_B.uid)));
  });

  it("allows the owner to read their own version", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    await assertSucceeds(getDoc(versionRef(USER_A.uid)));
  });

  it("denies creation when userId does not match auth.uid", async () => {
    const ref = versionRef(USER_A.uid);
    await assertFails(setDoc(ref, baseVersionFields(USER_B.uid, "draft")));
  });

  it("denies creation when parserPresetId does not match path preset", async () => {
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID);
    await assertFails(
      setDoc(ref, {
        ...baseVersionFields(USER_A.uid, "draft"),
        parserPresetId: "some-other-preset",
      }),
    );
  });

  it("denies creation when lifecycle is not 'draft'", async () => {
    const ref = versionRef(USER_A.uid);
    await assertFails(setDoc(ref, baseVersionFields(USER_A.uid, "published")));
  });

  it("denies creation when a draft carries a publishedSnapshot field", async () => {
    const ref = versionRef(USER_A.uid);
    await assertFails(
      setDoc(ref, {
        ...baseVersionFields(USER_A.uid, "draft"),
        publishedSnapshot: { snapshot: true },
      }),
    );
  });

  it("denies creation when schemaVersion is not 1", async () => {
    const ref = versionRef(USER_A.uid);
    await assertFails(
      setDoc(ref, {
        ...baseVersionFields(USER_A.uid, "draft"),
        schemaVersion: 2,
      }),
    );
  });

  it("denies creation when createdAt is not a server timestamp", async () => {
    const ref = versionRef(USER_A.uid);
    await assertFails(
      setDoc(ref, {
        ...baseVersionFields(USER_A.uid, "draft"),
        createdAt: new Date() as unknown as ReturnType<typeof serverTimestamp>,
      }),
    );
  });

  it("allows the owner to create a valid draft version", async () => {
    const ref = versionRef(USER_A.uid);
    await assertSucceeds(setDoc(ref, baseVersionFields(USER_A.uid, "draft")));
  });

  it("denies updates that change userId", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertFails(updateDoc(ref, { userId: USER_B.uid }));
  });

  it("denies updates that change parserPresetId", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertFails(updateDoc(ref, { parserPresetId: "some-other-preset" }));
  });

  it("denies updates that transition lifecycle from draft to published without publishedAt + publishedSnapshot", async () => {
    // The draft→published transition is the only sanctioned lifecycle change
    // (firestore.rules:153). The transition MUST include both `publishedAt`
    // and `publishedSnapshot` and re-stamp `updatedAt`; otherwise the
    // transition rule does not match and the call is denied.
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertFails(updateDoc(ref, { lifecycle: "published" }));
  });

  it("allows the owner to publish a draft by transitioning to published with publishedAt and publishedSnapshot", async () => {
    // The G2 `publishParserVersion` repository performs this exact update:
    // a draft is rewritten in place with `lifecycle: "published"`,
    // `publishedAt` server-stamped, and the `publishedSnapshot` payload
    // included. firestore.rules:153 accepts the transition.
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertSucceeds(
      updateDoc(ref, {
        lifecycle: "published",
        publishedAt: serverTimestamp(),
        publishedSnapshot: { snapshot: true },
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("denies the owner from publishing a draft without publishedSnapshot", async () => {
    // The draft→published branch explicitly requires the field
    // (firestore.rules:163). The repository's `publishParserVersion`
    // always sets it, but a hand-crafted call from a misbehaving client
    // must be rejected.
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertFails(
      updateDoc(ref, {
        lifecycle: "published",
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("denies updates to a published version (immutability)", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "published"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertFails(updateDoc(ref, { notes: "tampered" }));
  });

  it("allows the owner to update mutable fields on a draft", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertSucceeds(
      updateDoc(ref, {
        notes: "edited",
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("denies updates by a non-owner", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_B.uid);
    await assertFails(updateDoc(ref, { notes: "hijack" }));
  });

  it("denies the owner from deleting a published version (rules enforce immutability)", async () => {
    // Firestore rules for /versions/{versionId} block delete unless
    // lifecycle === "draft" (firestore.rules:152). This is the rules-level
    // immutability guarantee for published versions; the client guard in
    // `deleteParserVersion` is defense-in-depth.
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "published"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertFails(deleteDoc(ref));
  });

  it("allows the owner to delete a draft version", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(
        doc(context.firestore(), "parserPresets", PRESET_ID, "versions", VERSION_ID),
        baseVersionFields(USER_A.uid, "draft"),
      );
    });
    const ref = versionRef(USER_A.uid);
    await assertSucceeds(deleteDoc(ref));
  });
});
