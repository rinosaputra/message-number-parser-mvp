import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// Stub Badge before importing TrustBadges.
vi.mock("@/components/ui/badge", () => ({
  Badge: ({ variant, children }: { variant?: unknown; children?: React.ReactNode }) => (
    <span data-variant={(variant ?? "default") as string}>{children}</span>
  ),
}));

vi.mock("@/components/shared/badge-group", async () => {
  const mod = await import("@/components/shared/badge-group");
  return { BadgeGroup: mod.BadgeGroup };
});

import { TrustBadges } from "@/components/shared/trust-badges";

describe("TrustBadges", () => {
  it("renders all trust badge labels", () => {
    render(<TrustBadges />);

    expect(screen.getByText("Runs locally")).toBeInTheDocument();
    expect(screen.getByText("No server required")).toBeInTheDocument();
    expect(screen.getByText("No auth token stored")).toBeInTheDocument();
    expect(screen.getByText("Firestore history (opt-in)")).toBeInTheDocument();
  });

  it("applies default variant to the first row of badges", () => {
    render(<TrustBadges />);

    const allBadges = [...document.querySelectorAll("[data-variant]")];
    const firstBadge = allBadges[0];

    expect(firstBadge).toHaveAttribute("data-variant", "default");
  });

  it("applies outline variant to the second row of badges", () => {
    render(<TrustBadges />);

    const badges = [...document.querySelectorAll("[data-variant]")];

    const outlineBadges = badges.filter((b) => b.getAttribute("data-variant") === "outline");

    expect(outlineBadges).toHaveLength(2);
  });
});
