import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

import { useParserDraftStore } from "@/features/parser/stores/parser-draft.store";
import { DraftIndicator } from "@/features/parser/components/draft-indicator";

describe("DraftIndicator", () => {
  beforeEach(() => {
    useParserDraftStore.getState().reset();
  });

  it("renders nothing when status is not ready", () => {
    useParserDraftStore.setState({
      uid: "u-1",
      status: "hydrating",
      draft: { rawInput: "x", result: null },
    });
    const { container } = render(<DraftIndicator />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders nothing when draft is empty (no input, no result)", () => {
    useParserDraftStore.setState({
      uid: "u-1",
      status: "ready",
      draft: { rawInput: "", result: null },
    });
    const { container } = render(<DraftIndicator />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders 'Draft saved locally on this browser' when a saved draft is loaded with rawInput", () => {
    useParserDraftStore.setState({
      uid: "u-1",
      status: "ready",
      draft: { rawInput: "H1=07x3", result: null },
    });
    render(<DraftIndicator />);
    expect(screen.getByText(/draft saved locally on this browser/i)).toBeInTheDocument();
  });

  it("renders 'Draft saved locally on this browser' when a saved result is loaded", () => {
    useParserDraftStore.setState({
      uid: "u-1",
      status: "ready",
      draft: {
        rawInput: "",
        result: {
          code: "X",
          sourceRows: 0,
          extractedGroups: [],
          atomicItems: 0,
          totalQuantity: 0,
          rawGroups: [],
          aggregatedRows: [],
          trace: [],
          warnings: [],
        } as never,
      },
    });
    render(<DraftIndicator />);
    expect(screen.getByText(/draft saved locally on this browser/i)).toBeInTheDocument();
  });
});
