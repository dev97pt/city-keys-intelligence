import type { ComponentType } from "react";
import { Button } from "@/components/ui/button";

export function PageSpinner() {
  return (
    <div className="mt-12 flex justify-center" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

export function PageEmpty({ icon: Icon, text }: { icon: ComponentType<{ className?: string }>; text: string }) {
  return (
    <div className="mt-8 rounded-lg border border-border bg-card p-12 text-center">
      <Icon className="mx-auto h-10 w-10 text-muted-foreground" />
      <p className="mt-4 text-sm text-muted-foreground">{text}</p>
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
