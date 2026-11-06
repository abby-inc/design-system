"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// PROVISOIRE (ds-gaps.md) : sous-navigation d'une section (« Mes comptes », Facturation).

export type ProtoSubNavItem = {
  href: string;
  label: string;
  description?: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
  active?: boolean;
};

export function ProtoSubNav({
  title,
  items,
  footer,
}: {
  title: string;
  items: ProtoSubNavItem[];
  footer?: ReactNode;
}) {
  return (
    <nav aria-label={title} className="flex w-64 shrink-0 flex-col gap-2 border-r border-border p-4">
      <p className="px-3 pt-1 pb-1 text-label-sm text-muted-foreground">{title}</p>
      <ul className="flex flex-col gap-1">
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={it.active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 outline-none transition-colors duration-fast",
                "focus-visible:ring-[3px] focus-visible:ring-ring",
                it.active ? "bg-muted text-foreground" : "text-sidebar-foreground hover:bg-card-hover",
              )}
            >
              {it.icon && <span className="flex shrink-0 [&_svg]:icon-md">{it.icon}</span>}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label-md">{it.label}</span>
                {it.description && <span className="truncate text-body-xs text-muted-foreground">{it.description}</span>}
              </span>
              {it.trailing}
            </Link>
          </li>
        ))}
      </ul>
      {footer && <div className="mt-1">{footer}</div>}
    </nav>
  );
}
