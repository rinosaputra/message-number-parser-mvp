/**
 * HistoryEmptyState
 *
 * Friendly "no saved parsings yet" message with a CTA to create the
 * first parsing. Shown when the user's history list query returns an
 * empty array.
 */

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

export function HistoryEmptyState() {
  return (
    <Empty data-testid="history-empty-state">
      <EmptyHeader>
        <EmptyTitle>No saved parsings yet</EmptyTitle>
        <EmptyDescription>
          Run the parser on a message and save the result to see it here.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link to="/parsing/new" data-testid="history-empty-create-link">
            Create your first parsing
          </Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
