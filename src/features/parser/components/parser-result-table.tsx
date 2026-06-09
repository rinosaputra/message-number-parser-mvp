import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { ParserExtractedGroup, ParserResult } from "@/features/parser/types";

type ParserResultTableProps = {
  result: ParserResult;
};

export function ParserResultTable({ result }: ParserResultTableProps): React.ReactNode {
  const groups: ParserExtractedGroup[] = result.aggregatedRows;
  const trace = result.trace;

  if (groups.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No aggregated groups. Inspect the Trace tab to see why each row was rejected.
      </p>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Source</TableHead>
            <TableHead>Value</TableHead>
            <TableHead className="text-right">Breakdown</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map((group, idx) => {
            const traceEntry = trace.find((t) => t.groups.includes(group.value));
            return (
              <TableRow key={`${group.value}-${idx}`}>
                <TableCell className="text-muted-foreground text-xs">
                  {traceEntry ? `R${traceEntry.rowIndex + 1}` : "—"}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono text-xs">
                    {group.value}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-xs">
                  {group.breakdown.join(" + ") || "0"}
                </TableCell>
                <TableCell className="text-right font-mono text-xs">{group.quantity}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
