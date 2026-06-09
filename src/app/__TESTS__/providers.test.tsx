import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AppProviders } from "@/app/providers";

vi.mock("@/lib/firebase/firebase-auth", () => ({
  auth: {
    onAuthStateChanged: vi.fn((_auth: unknown, callback: (user: null) => void) => {
      callback(null);
      return () => {};
    }),
    signOut: vi.fn(),
  },
}));

vi.mock("firebase/auth", () => ({
  onAuthStateChanged: vi.fn((_auth: unknown, callback: (user: null) => void) => {
    callback(null);
    return () => {};
  }),
}));

describe("AppProviders", () => {
  it("renders children and does not throw under the dev guard", async () => {
    render(
      <AppProviders>
        <div data-testid="child" />
      </AppProviders>,
    );

    expect(screen.getByTestId("child")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId("child")).toBeInTheDocument();
    });
  });

  it("does not throw when the AuthProvider subscription is mocked", async () => {
    const { container } = render(
      <AppProviders>
        <span>parser app</span>
      </AppProviders>,
    );

    expect(container.textContent).toContain("parser app");
  });
});
