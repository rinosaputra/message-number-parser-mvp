import { useState } from "react";
import { Copy, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ParserResult } from "@/features/parser/types";

type ParserJsonViewProps = {
  result: ParserResult;
};

export function ParserJsonView({ result }: ParserJsonViewProps): React.ReactNode {
  const [copied, setCopied] = useState(false);

  const json = JSON.stringify(result, null, 2);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // best-effort
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={onCopy} aria-label="Copy JSON">
          {copied ? (
            <>
              <Check />
              Copied
            </>
          ) : (
            <>
              <Copy />
              Copy
            </>
          )}
        </Button>
      </div>
      <pre
        data-testid="parser-json-view"
        className="bg-muted/40 overflow-x-auto rounded-md border p-4 font-mono text-xs leading-relaxed"
      >
        {json}
      </pre>
    </div>
  );
}
