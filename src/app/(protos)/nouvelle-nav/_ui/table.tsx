import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// PROVISOIRE (ds-gaps.md) : le DS n'a pas de tableau de données.

export function ProtoTable({ className, children, ...props }: ComponentProps<"table">) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card inset-ring inset-ring-border">
      <table className={cn("w-full border-collapse text-body-sm text-foreground", className)} {...props}>
        {children}
      </table>
    </div>
  );
}

export function ProtoTh({ className, align, ...props }: ComponentProps<"th"> & { align?: "left" | "right" | "center" }) {
  return (
    <th
      className={cn(
        "h-10 border-b border-border bg-surface-subtle px-4 text-left text-label-sm text-muted-foreground",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
      {...props}
    />
  );
}

export function ProtoTr({
  className,
  interactive,
  selected,
  ...props
}: ComponentProps<"tr"> & { interactive?: boolean; selected?: boolean }) {
  return (
    <tr
      className={cn(
        "border-b border-border last:border-b-0",
        interactive && "cursor-pointer transition-colors duration-fast hover:bg-card-hover",
        selected && "bg-muted hover:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

export function ProtoTd({ className, align, ...props }: ComponentProps<"td"> & { align?: "left" | "right" | "center" }) {
  return (
    <td
      className={cn(
        "h-13 px-4 align-middle",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
      {...props}
    />
  );
}

/** Ligne de titre de groupe dans un tableau (« À venir »). */
export function ProtoTableGroup({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
  return (
    <tr className="border-b border-border bg-surface-subtle">
      <td colSpan={colSpan} className="px-4 py-2 text-label-sm text-muted-foreground">
        {children}
      </td>
    </tr>
  );
}
