/**
 * ErrorState tests
 *
 * Verifies the component renders an error message, description, and optional
 * retry action.
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { ErrorState } from "../error-state";

describe("ErrorState", () => {
  it("renders the error message", () => {
    render(<ErrorState message="Failed to load" />);
    expect(screen.getByText("Failed to load")).toBeInTheDocument();
  });

  it("renders optional description", () => {
    render(<ErrorState message="Failed to load" description="Please check your connection." />);
    expect(screen.getByText("Please check your connection.")).toBeInTheDocument();
  });

  it("renders a retry link when actionLabel/actionTo provided", () => {
    render(
      <MemoryRouter>
        <ErrorState message="Failed to load" actionLabel="Retry" actionTo="/dashboard" />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: /retry/i });
    expect(link).toHaveAttribute("href", "/dashboard");
  });

  it("does not render action when no action props", () => {
    render(<ErrorState message="Something broke" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("renders default icon", () => {
    const { container } = render(<ErrorState message="Something broke" />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
