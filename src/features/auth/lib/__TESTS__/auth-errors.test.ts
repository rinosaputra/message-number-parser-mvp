import { describe, expect, it } from "vitest";

import { mapAuthError } from "@/features/auth/lib/auth-errors";

describe("mapAuthError", () => {
  const cases: ReadonlyArray<readonly [string, string]> = [
    ["auth/user-not-found", "No account found for that email address."],
    ["auth/invalid-credential", "Incorrect email or password. Please try again."],
    ["auth/weak-password", "The password is too short. Please choose a longer one."],
    ["auth/email-already-in-use", "An account with that email already exists."],
    ["auth/invalid-email", "That email address doesn't look right."],
    ["auth/too-many-requests", "Too many attempts. Please wait a moment and try again."],
    ["auth/network-request-failed", "Unable to reach the server. Check your connection."],
    ["auth/operation-not-allowed", "This sign-in method isn't enabled yet. Contact support."],
    ["auth/invalid-api-key", "Server misconfiguration. Contact support."],
  ] as const;

  it.each(cases)("maps %s to a friendly message", (code, expected) => {
    expect(mapAuthError({ code, message: "raw-message" })).toBe(expected);
  });

  it("falls back to the original message for unknown codes", () => {
    expect(mapAuthError({ code: "auth/unsupported", message: "raw fallback" })).toBe(
      "raw fallback",
    );
  });
});
