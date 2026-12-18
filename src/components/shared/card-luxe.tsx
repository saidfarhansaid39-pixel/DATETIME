import { cn } from "@/lib/utils";

interface CardLuxeProps {
  className?: string;
  children: React.ReactNode;
}

export function CardLuxe({ className, children }: CardLuxeProps) {
  return (
    <div className={cn(
      "bg-card card-foreground rounded-xl overflow-hidden shadow-luxe border border-border",
      className
    )}>
      {children}
    </div>
  );
}