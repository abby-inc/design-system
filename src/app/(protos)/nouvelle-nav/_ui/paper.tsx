import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// PROVISOIRE (ds-gaps.md) : aperçu d'un document façon page A4.

export function ProtoPaper({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[794px] min-h-[1000px] rounded-sm bg-card p-14 text-card-foreground shadow-lg inset-ring inset-ring-border",
        className,
      )}
      {...props}
    />
  );
}
