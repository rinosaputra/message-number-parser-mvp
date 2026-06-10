/**
 * Phase 9 Group 5 — Firestore Security Rules tests for `/parserPresets/{presetId}`.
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
});

const USER_A = { uid: "user-a" };
const USER_B = { uid: "user-b" };

function presetRef(env: RulesTestEnvironment, uid: string, presetId: string) {
  return doc(env.authenticatedContext(uid).firestore(), "parserPresets", presetId);
}

function seededPresetData(uid: string) {
  return {
    userId: uid,
    name: "My Preset",
    code: "H1",
    description: "Default fixture",
    builtIn: false,
    draftVersionId: null,
    publishedVersionId: null,
    schemaVersion: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

async function seedPreset(_env: RulesTestEnvironment, uid: string, presetId: string) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "parserPresets", presetId), {
      ...seededPresetData(uid),
    });
  });
}

describe("parserPresets security rules", () => {
  it("denies unauthenticated reads", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "parserPresets", "p1"), {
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
    const ref = doc(testEnv.unauthenticatedContext().firestore(), "parserPresets", "p1");
    await assertFails(getDoc(ref));
  });

  it("denies reads for a non-owner authenticated user", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ref = presetRef(testEnv, USER_B.uid, "p1");
    await assertFails(getDoc(ref));
  });

  it("allows the owner to read their own preset", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ref = presetRef(testEnv, USER_A.uid, "p1");
    await assertSucceeds(getDoc(ref));
  });

  it("denies creation when userId does not match auth.uid", async () => {
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      setDoc(ref, {
        ...seededPresetData(USER_B.uid),
      }),
    );
  });

  it("denies creation of a builtIn preset (builtIn must be false on client writes)", async () => {
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      setDoc(ref, {
        ...seededPresetData(USER_A.uid),
        builtIn: true,
      }),
    );
  });

  it("denies creation when schemaVersion is not 1", async () => {
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      setDoc(ref, {
        ...seededPresetData(USER_A.uid),
        schemaVersion: 2,
      }),
    );
  });

  it("denies creation when createdAt is not a server timestamp", async () => {
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      setDoc(ref, {
        ...seededPresetData(USER_A.uid),
        createdAt: new Date() as unknown as ReturnType<typeof serverTimestamp>,
      }),
    );
  });

  it("allows the owner to create a valid preset", async () => {
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertSucceeds(setDoc(ref, seededPresetData(USER_A.uid)));
  });

  it("denies updates that change userId", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      updateDoc(ref, {
        userId: USER_B.uid,
      }),
    );
  });

  it("denies updates that toggle builtIn to true", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      updateDoc(ref, {
        builtIn: true,
      }),
    );
  });

  it("denies updates by a non-owner", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ctx = testEnv.authenticatedContext(USER_B.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(
      updateDoc(ref, {
        name: "Hijacked",
      }),
    );
  });

  it("allows the owner to update mutable fields and refreshes updatedAt", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertSucceeds(
      updateDoc(ref, {
        name: "Renamed",
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("denies delete by a non-owner", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ctx = testEnv.authenticatedContext(USER_B.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertFails(deleteDoc(ref));
  });

  it("allows the owner to delete their preset", async () => {
    await seedPreset(testEnv, USER_A.uid, "p1");
    const ctx = testEnv.authenticatedContext(USER_A.uid);
    const ref = doc(ctx.firestore(), "parserPresets", "p1");
    await assertSucceeds(deleteDoc(ref));
  });
});
