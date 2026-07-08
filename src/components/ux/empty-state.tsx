import type { ReactNode } from "react";
import { SearchX } from "lucide-react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon = <SearchX className="h-10 w-10 text-muted-foreground/50" />,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed bg-panel/50 p-8 text-center animate-in fade-in zoom-in-95 duration-300 ${className}`}
    >
      <div className="mb-4 rounded-full bg-secondary/50 p-4 shadow-sm">{icon}</div>
      <h3 className="mb-1 text-lg font-bold text-foreground">{title}</h3>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
