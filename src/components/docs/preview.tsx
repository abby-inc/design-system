import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Cadre d'aperçu d'un composant, avec le code d'usage en dessous. */
export function Preview({
  children,
  code,
  className,
}: {
  children: ReactNode;
  code?: string;
  className?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div className={cn("flex flex-wrap items-center gap-4 bg-background p-8", className)}>{children}</div>
      {code && (
        <pre className="overflow-x-auto border-t border-border bg-surface-subtle px-4 py-3 font-mono text-body-sm text-muted-foreground">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
