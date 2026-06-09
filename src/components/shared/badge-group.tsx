import { Badge } from "@/components/ui/badge";

export type BadgeGroupVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link";

export type BadgeGroupItem = {
  label: string;
  variant?: BadgeGroupVariant;
  count?: number;
};

export function BadgeGroup({ items }: { items: BadgeGroupItem[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap items-center gap-2" aria-label="Badge list">
      {items.map((item) => {
        const text = typeof item.count === "number" ? `${item.label} ${item.count}` : item.label;
        return (
          <li key={item.label}>
            <Badge variant={item.variant ?? "default"}>{text}</Badge>
          </li>
        );
      })}
    </ul>
  );
}
