interface ResultPanelProps {
  label: string;
  value: string | number;
  subtext?: string;
  className?: string;
}

export function ResultPanel({ label, value, subtext, className }: ResultPanelProps) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-6 text-center ${className || ""}`}>
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      {subtext && (
        <p className="text-sm text-muted-foreground mt-2">{subtext}</p>
      )}
    </div>
  );
}
