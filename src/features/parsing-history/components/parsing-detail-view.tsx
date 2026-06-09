/**
 * ParsingDetailView
 *
 * Read-only rendering of a single saved parsing record. Rehydrates a full
 * `ParserResult` from the stored fields and feeds it to the existing
 * `ParserResultView`, so the detail page shows the same four-tab view
 * (`Table`, `Raw Groups`, `JSON`, `Trace`) as the live parser page.
 *
 * The page composes the header (title + code + timestamps), the shared
 * summary cards, and a `Delete record` button in the header. The actual
 * delete confirmation flow lives in `DeleteParsingRecordDialog`; the
 * detail view exposes an `onDelete` callback the page wires to it.
 */

import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ParserResultView } from "@/features/parser/components/parser-result-view";
import { formatParsingSummary } from "@/features/parsing-history/lib/format-parsing-summary";
import type { ParsingRecord } from "@/features/parsing-history/types/parsing-record";
import type { ParserResult } from "@/features/parser/types";

type ParsingDetailViewProps = {
  record: ParsingRecord;
  onDelete: () => void;
};

export function ParsingDetailView({ record, onDelete }: ParsingDetailViewProps) {
  const createdLabel = format(record.createdAt.toDate(), "yyyy-MM-dd HH:mm");
  const updatedLabel = format(record.updatedAt.toDate(), "yyyy-MM-dd HH:mm");

  // Rehydrate the full ParserResult from the persisted fields. The stored
  // shape omits `errors` (warnings are summarised on the document) and the
  // caller's `code` is the same as the document's `code`, so an empty
  // errors array is the only honest value we can produce here.
  const result: ParserResult = {
    code: record.code,
    rawGroups: record.rawGroups,
    aggregatedRows: record.aggregatedRows,
    trace: record.trace,
    summary: record.summary,
    errors: [],
  };

  return (
    <article className="flex flex-col gap-6" data-testid="parsing-detail-view">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight" data-testid="parsing-detail-title">
            {record.title}
          </h1>
          <p className="text-muted-foreground text-sm" data-testid="parsing-detail-summary">
            {formatParsingSummary(record.summary)}
          </p>
          <p className="text-muted-foreground text-xs" data-testid="parsing-detail-meta">
            Saved {createdLabel}
            {createdLabel !== updatedLabel && ` · updated ${updatedLabel}`}
          </p>
        </div>
        <Button
          type="button"
          variant="destructive"
          onClick={onDelete}
          data-testid="parsing-detail-delete-button"
        >
          Delete record
        </Button>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Result</CardTitle>
        </CardHeader>
        <CardContent>
          <ParserResultView result={result} />
        </CardContent>
      </Card>
    </article>
  );
}
