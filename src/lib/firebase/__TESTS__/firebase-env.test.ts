import { describe, it, expect } from "vitest";
import {
  FirebaseEnvError,
  VITE_FIREBASE_ENV_KEYS,
  isFirebaseEnvError,
  loadFirebaseEnv,
} from "@/lib/firebase/firebase-env";

const FULL_ENV: Record<string, string> = {
  VITE_FIREBASE_API_KEY: "test-api-key",
  VITE_FIREBASE_AUTH_DOMAIN: "test.firebaseapp.com",
  VITE_FIREBASE_PROJECT_ID: "test-project",
  VITE_FIREBASE_STORAGE_BUCKET: "test.appspot.com",
  VITE_FIREBASE_MESSAGING_SENDER_ID: "1234567890",
  VITE_FIREBASE_APP_ID: "1:1234567890:web:abc",
  VITE_FIREBASE_MEASUREMENT_ID: "G-TEST1234",
};

describe("loadFirebaseEnv", () => {
  it("returns a frozen env object when all keys are present", () => {
    const env = loadFirebaseEnv(FULL_ENV);
    expect(env).toEqual({
      apiKey: "test-api-key",
      authDomain: "test.firebaseapp.com",
      projectId: "test-project",
      storageBucket: "test.appspot.com",
      messagingSenderId: "1234567890",
      appId: "1:1234567890:web:abc",
      measurementId: "G-TEST1234",
    });
    expect(Object.isFrozen(env)).toBe(true);
  });

  it("trims whitespace from values", () => {
    const env = loadFirebaseEnv({
      ...FULL_ENV,
      VITE_FIREBASE_API_KEY: "  test-api-key  ",
    });
    expect(env.apiKey).toBe("test-api-key");
  });

  it("throws FirebaseEnvError listing every missing key", () => {
    const partial = {
      ...FULL_ENV,
      VITE_FIREBASE_API_KEY: "",
      VITE_FIREBASE_PROJECT_ID: undefined,
    };

    try {
      loadFirebaseEnv(partial);
      expect.fail("expected loadFirebaseEnv to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(FirebaseEnvError);
      if (!(error instanceof FirebaseEnvError)) return;
      expect(error.missingKeys).toEqual(["VITE_FIREBASE_API_KEY", "VITE_FIREBASE_PROJECT_ID"]);
      expect(error.message).toContain("VITE_FIREBASE_API_KEY");
      expect(error.message).toContain("VITE_FIREBASE_PROJECT_ID");
    }
  });

  it("treats empty strings as missing", () => {
    const empty: Record<string, string> = {
      ...FULL_ENV,
      VITE_FIREBASE_API_KEY: "",
      VITE_FIREBASE_AUTH_DOMAIN: "   ",
    };
    try {
      loadFirebaseEnv(empty);
      expect.fail("expected loadFirebaseEnv to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(FirebaseEnvError);
      if (!(error instanceof FirebaseEnvError)) return;
      expect(error.missingKeys).toEqual(["VITE_FIREBASE_API_KEY", "VITE_FIREBASE_AUTH_DOMAIN"]);
    }
  });

  it("throws when measurementId is missing", () => {
    const partial = {
      ...FULL_ENV,
      VITE_FIREBASE_MEASUREMENT_ID: undefined,
    };
    try {
      loadFirebaseEnv(partial);
      expect.fail("expected loadFirebaseEnv to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(FirebaseEnvError);
      if (!(error instanceof FirebaseEnvError)) return;
      expect(error.missingKeys).toEqual(["VITE_FIREBASE_MEASUREMENT_ID"]);
    }
  });

  it("throws when no keys are present and lists every required key", () => {
    try {
      loadFirebaseEnv({});
      expect.fail("expected loadFirebaseEnv to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(FirebaseEnvError);
      if (!(error instanceof FirebaseEnvError)) return;
      expect(error.missingKeys).toEqual([...VITE_FIREBASE_ENV_KEYS]);
    }
  });

  it("does not include env values in the error message", () => {
    const partial = {
      VITE_FIREBASE_API_KEY: "super-secret-value",
      VITE_FIREBASE_AUTH_DOMAIN: "test.firebaseapp.com",
    };
    try {
      loadFirebaseEnv(partial);
      expect.fail("expected loadFirebaseEnv to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(FirebaseEnvError);
      if (!(error instanceof FirebaseEnvError)) return;
      expect(error.message).not.toContain("super-secret-value");
    }
  });
});

describe("isFirebaseEnvError", () => {
  it("returns true for FirebaseEnvError instances", () => {
    const err = new FirebaseEnvError(["VITE_FIREBASE_API_KEY"]);
    expect(isFirebaseEnvError(err)).toBe(true);
  });

  it("returns false for non-FirebaseEnvError values", () => {
    expect(isFirebaseEnvError(new Error("nope"))).toBe(false);
    expect(isFirebaseEnvError("string")).toBe(false);
    expect(isFirebaseEnvError(null)).toBe(false);
    expect(isFirebaseEnvError(undefined)).toBe(false);
  });
});

describe("VITE_FIREBASE_ENV_KEYS", () => {
  it("is typed as readonly and lists every required key", () => {
    const assertion: readonly string[] = VITE_FIREBASE_ENV_KEYS;
    expect(assertion).toEqual([
      "VITE_FIREBASE_API_KEY",
      "VITE_FIREBASE_AUTH_DOMAIN",
      "VITE_FIREBASE_PROJECT_ID",
      "VITE_FIREBASE_STORAGE_BUCKET",
      "VITE_FIREBASE_MESSAGING_SENDER_ID",
      "VITE_FIREBASE_APP_ID",
      "VITE_FIREBASE_MEASUREMENT_ID",
    ]);
  });
});
