import { cn } from "@/lib/utils";

type LoadingStateSize = "sm" | "md" | "full";

type LoadingStateProps = {
  label?: string;
  size?: LoadingStateSize;
};

const SIZE_CLASSES: Record<LoadingStateSize, string> = {
  sm: "min-h-[3rem] py-2 text-xs",
  md: "min-h-[50vh] text-sm",
  full: "min-h-[75vh] text-sm",
};

export function LoadingState({ label = "Loading...", size = "md" }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("text-muted-foreground flex items-center justify-center", SIZE_CLASSES[size])}
    >
      <span>{label}</span>
    </div>
  );
}
