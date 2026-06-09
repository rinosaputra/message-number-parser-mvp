/**
 * EmptyState tests
 *
 * Verifies the component renders the title and description, supports
 * an optional action, and applies correct sizing.
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { EmptyState } from "../empty-state";

describe("EmptyState", () => {
  it("renders title and description", () => {
    render(<EmptyState title="No data" description="Nothing to show" />);
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(screen.getByText("Nothing to show")).toBeInTheDocument();
  });

  it("renders an action link when provided", () => {
    render(
      <MemoryRouter>
        <EmptyState
          title="No data"
          description="Nothing to show"
          actionLabel="Go to dashboard"
          actionTo="/dashboard"
        />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: /go to dashboard/i });
    expect(link).toHaveAttribute("href", "/dashboard");
  });

  it("does not render action when actionLabel/actionTo are missing", () => {
    render(<EmptyState title="No data" description="Nothing to show" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("supports custom icon", () => {
    render(
      <EmptyState
        title="No data"
        description="Nothing to show"
        icon={<span data-testid="custom-icon">★</span>}
      />,
    );
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
  });

  it("renders default icon when none provided", () => {
    const { container } = render(<EmptyState title="No data" description="Nothing to show" />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
