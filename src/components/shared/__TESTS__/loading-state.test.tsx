/**
 * LoadingState tests
 *
 * Verifies the component renders its label and supports size variants.
 */

import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { LoadingState } from "../loading-state";

describe("LoadingState", () => {
  it("renders default label", () => {
    render(<LoadingState />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders custom label", () => {
    render(<LoadingState label="Fetching..." />);
    expect(screen.getByText("Fetching...")).toBeInTheDocument();
  });

  it("applies small size when size=sm", () => {
    const { container } = render(<LoadingState size="sm" />);
    expect(container.firstChild).toHaveClass("min-h-[3rem]");
  });

  it("applies default (medium) size", () => {
    const { container } = render(<LoadingState />);
    expect(container.firstChild).toHaveClass("min-h-[50vh]");
  });

  it("applies full-page size", () => {
    const { container } = render(<LoadingState size="full" />);
    expect(container.firstChild).toHaveClass("min-h-[75vh]");
  });

  it("sets role=status and aria-live", () => {
    const { container } = render(<LoadingState />);
    expect(container.firstChild).toHaveAttribute("role", "status");
    expect(container.firstChild).toHaveAttribute("aria-live", "polite");
  });
});
