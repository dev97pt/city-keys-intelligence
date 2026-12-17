import type { ComponentType, ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function PageSpinner() {
  return (
    <div className="mt-12 flex justify-center" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

export function PageEmpty({
  icon: Icon,
  text,
  detail,
  action,
}: {
  icon: ComponentType<{ className?: string }>;
  text: string;
  /** A second line explaining what to do meanwhile. */
  detail?: string;
  /** A link or button to the next useful place. */
  action?: ReactNode;
}) {
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-primary/25 bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </span>
      <p className="mt-4 font-serif text-lg text-foreground">{text}</p>
      {detail && <p className="mx-auto mt-2 max-w-sm text-balance text-sm text-muted-foreground">{detail}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageError({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="mt-8 rounded-lg border border-destructive/40 bg-destructive/10 p-8 text-center" role="alert">
      <p className="text-sm text-foreground">{text}</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>Try again</Button>
    </div>
  );
}
