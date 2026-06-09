import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BadgeGroup } from "@/components/shared/badge-group";

// Badge is a stubbed shadcn primitive for TDD purposes.
vi.mock("@/components/ui/badge", () => ({
  Badge: ({ variant, children }: { variant?: unknown; children?: React.ReactNode }) => (
    <span data-variant={(variant ?? "default") as string}>{children}</span>
  ),
}));

describe("BadgeGroup", () => {
  it("renders all badge items with their labels", () => {
    render(<BadgeGroup items={[{ label: "Runs locally" }, { label: "No server required" }]} />);

    expect(screen.getByText("Runs locally")).toBeInTheDocument();
    expect(screen.getByText("No server required")).toBeInTheDocument();
  });

  it("applies the default variant when none is specified", () => {
    render(<BadgeGroup items={[{ label: "alpha" }]} />);

    expect(screen.getByText("alpha")).toHaveAttribute("data-variant", "default");
  });

  it("applies the specified variant when provided", () => {
    render(<BadgeGroup items={[{ label: "beta", variant: "outline" }]} />);

    expect(screen.getByText("beta")).toHaveAttribute("data-variant", "outline");
  });

  it("renders the count suffix when count is provided", () => {
    render(<BadgeGroup items={[{ label: "gamma", count: 42 }]} />);

    expect(screen.getByText("gamma 42")).toBeInTheDocument();
  });

  it("does not render a count suffix when count is omitted", () => {
    render(<BadgeGroup items={[{ label: "delta" }]} />);

    expect(screen.getByText("delta").textContent).not.toContain(" ");
  });

  it("renders nothing when items is empty", () => {
    const { container } = render(<BadgeGroup items={[]} />);

    expect(container.firstChild).toBeNull();
  });

  it("uses separate keys for each item", () => {
    const { container } = render(<BadgeGroup items={[{ label: "a" }, { label: "b" }]} />);

    const badges = container.querySelectorAll("[data-variant]");
    expect(badges).toHaveLength(2);
  });
});
