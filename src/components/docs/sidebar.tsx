"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { title: "Démarrer", items: [{ href: "/", label: "Accueil" }] },
  {
    title: "Fondations",
    items: [
      { href: "/fondations/couleurs", label: "Couleurs" },
      { href: "/fondations/typographie", label: "Typographie" },
    ],
  },
  { title: "Composants", items: [{ href: "/composants/button", label: "Button" }] },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-6">
      {NAV.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-sm font-semibold text-muted-foreground">{group.title}</p>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-sm px-3 py-1.5 text-sm transition-colors hover:bg-sidebar-accent",
                pathname === item.href && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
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
