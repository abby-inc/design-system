"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV } from "@/components/docs/nav";

const GROUPS = [
  { title: "Démarrer", items: [{ href: "/", label: "Accueil" }] },
  ...NAV.filter((group) => group.items.length > 0),
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-6">
      {GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-label-sm text-muted-foreground">{group.title}</p>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-body-sm transition-colors hover:bg-sidebar-accent",
                pathname === item.href && "bg-sidebar-accent text-label-md text-sidebar-accent-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
