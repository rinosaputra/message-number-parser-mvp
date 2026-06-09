/**
 * HistoryListItem
 *
 * One row card in the parsing-history list. Renders the saved record's
 * title, the code, a one-line summary (via formatParsingSummary), and
 * the creation timestamp. The whole card is a link to the record's
 * detail page (`/history/:parsingId`).
 */

import { Link } from "react-router-dom";
import { format } from "date-fns";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatParsingSummary } from "@/features/parsing-history/lib/format-parsing-summary";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";

type HistoryListItemProps = {
  record: ParsingRecord;
};

export function HistoryListItem({ record }: HistoryListItemProps) {
  const createdLabel = format(record.createdAt.toDate(), "yyyy-MM-dd HH:mm");

  return (
    <Link
      to={`/history/${record.id}`}
      className="focus-visible:ring-ring block rounded-lg focus-visible:ring-2 focus-visible:outline-none"
      data-testid="history-list-item"
    >
      <Card className="hover:border-primary/40 transition-colors">
        <CardHeader>
          <CardTitle className="text-base">{record.title}</CardTitle>
          <CardDescription>{createdLabel}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm" data-testid="history-list-item-summary">
            {formatParsingSummary(record.summary)}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
