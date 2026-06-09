type LoadingStateProps = {
  label?: string;
};

export function LoadingState({ label = "Loading..." }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="text-muted-foreground flex min-h-[50vh] items-center justify-center text-sm"
    >
      <span>{label}</span>
    </div>
  );
}
