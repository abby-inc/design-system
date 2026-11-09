"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, ChartColumn, ChevronsUpDown, FileText, FlaskConical, Folder, House, Inbox, Landmark, LogOut, Settings, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { actions, useDb } from "../_data/store";
import { unreadCount } from "../_data/selectors";
import { PLAN_LABEL } from "../_data/plans";
import { R, routes } from "./routes";

// PROVISOIRE (ds-gaps.md) : le DS n'a pas de menu latéral d'application. Rendu repris de revamp/accueil.

const NAV = [
  { href: routes.accueil, label: "Accueil", icon: House },
  { href: routes.boite, label: "Boîte de réception", icon: Inbox },
  { href: routes.facturation, label: "Facturation", icon: FileText },
  { href: routes.comptes, label: "Comptes", icon: Landmark },
  { href: routes.declarations, label: "Déclarations", icon: CalendarCheck },
  { href: routes.documents, label: "Documents", icon: Folder },
  { href: routes.analyses, label: "Analyses", icon: ChartColumn },
];

const itemClass = (active: boolean) =>
  cn(
    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-label-md outline-none transition-colors duration-fast",
    "focus-visible:ring-[3px] focus-visible:ring-ring",
    active ? "bg-background text-foreground shadow-xs" : "hover:bg-background/70 hover:text-foreground",
  );

export function ProtoSidebar() {
  const db = useDb();
  const pathname = usePathname();
  const unread = unreadCount(db);
  const isActive = (href: string) => (href === R ? pathname === R : pathname.startsWith(href));

  return (
    <nav aria-label="Navigation principale" className="flex h-full w-60 shrink-0 flex-col gap-6 px-3 py-4 text-sidebar-foreground">
      <Link href={routes.accueil} className="px-3 pt-1 text-foreground" aria-label="Abby, accueil">
        <Logo mascotte={false} size="small" alt="" />
      </Link>
      <ul className="flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={isActive(href) ? "page" : undefined} className={itemClass(isActive(href))}>
              <Icon aria-hidden className="icon-md" />
              <span className="flex-1">{label}</span>
              {href === routes.boite && unread > 0 && (
                <Badge variant="solid" tone="neutral" size="sm" aria-label={`${unread} non lus`}>
                  {String(unread)}
                </Badge>
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-1">
        <Link href={routes.parametres} className={itemClass(isActive(routes.parametres))}>
          <Settings aria-hidden className="icon-md" />
          Paramètres
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left outline-none hover:bg-background/70 focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-highlight-soft text-label-sm text-highlight-soft-foreground">
                CM
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-label-md text-foreground">Camille Martin</span>
                <span className="text-body-xs text-muted-foreground">Plan {PLAN_LABEL[db.plan.tier]}</span>
              </span>
              <ChevronsUpDown aria-hidden className="icon-sm" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start">
            <DropdownMenuItem icon={<UserRound />}>Mon profil</DropdownMenuItem>
            <DropdownMenuItem icon={<FlaskConical />} trailing={<span className="text-body-xs text-muted-foreground">⌘ .</span>} onSelect={() => actions.toggleDemo(true)}>
              Panneau de démo
            </DropdownMenuItem>
            <DropdownMenuItem icon={<LogOut />}>Se déconnecter</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
