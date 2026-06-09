import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ParserResult } from "@/features/parser/types";

type ParserSummaryGridProps = {
  result: ParserResult;
};

type SummaryItem = {
  label: string;
  value: number | string;
  testId: string;
};

export function ParserSummaryGrid({ result }: ParserSummaryGridProps): React.ReactNode {
  const items: SummaryItem[] = [
    { label: "Code", value: result.code, testId: "summary-code" },
    { label: "Source rows", value: result.summary.sourceRows, testId: "summary-source-rows" },
    {
      label: "Extracted groups",
      value: result.summary.extractedGroups,
      testId: "summary-extracted-groups",
    },
    {
      label: "Atomic items",
      value: result.summary.atomicItems,
      testId: "summary-atomic-items",
    },
    {
      label: "Total quantity",
      value: result.summary.totalQuantity,
      testId: "summary-total-quantity",
    },
    {
      label: "Warnings",
      value: result.summary.warnings,
      testId: "summary-warnings",
    },
  ];

  return (
    <div
      data-testid="parser-summary-grid"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      {items.map((item) => (
        <Card key={item.testId} className="bg-muted/30">
          <CardHeader className="pb-1">
            <CardTitle className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              {item.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              data-testid={item.testId}
              className="font-mono text-xl font-semibold break-all tabular-nums"
            >
              {item.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
