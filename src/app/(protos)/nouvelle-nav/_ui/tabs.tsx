"use client";

import { cn } from "@/lib/utils";

// PROVISOIRE (ds-gaps.md) : le DS n'a pas d'onglets.

export type ProtoTab = { id: string; label: string; count?: number };

export function ProtoTabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: ProtoTab[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("flex gap-6 border-b border-border", className)}>
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative -mb-px flex h-11 items-center gap-2 border-b-2 text-label-md outline-none transition-colors duration-fast",
              "focus-visible:ring-[3px] focus-visible:ring-ring",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-full bg-muted px-1.5 text-label-sm text-muted-foreground">{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
