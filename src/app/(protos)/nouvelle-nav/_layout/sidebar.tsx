"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, ChartColumn, ChevronsUpDown, FileText, FlaskConical, Folder, House, Inbox, Landmark, LogOut, Settings, UserRound } from "lucide-react";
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
import { SETTINGS, settingsHref, useSettingsFlags } from "../_features/parametres/settings-home";
import { R, routes } from "./routes";

// PROVISOIRE (ds-gaps.md) : le DS n'a pas de menu latéral d'application. Rendu repris de revamp/accueil.

const NAV = [
  { href: routes.accueil, label: "Accueil", icon: House },
  { href: routes.boite, label: "Boîte de réception", icon: Inbox },
  { href: routes.facturation, label: "Facturation", icon: FileText },
  { href: routes.comptes, label: "Comptes", icon: Landmark },
  { href: routes.documents, label: "Documents", icon: Folder },
  { href: routes.analyses, label: "Analyses", icon: ChartColumn },
];

const itemClass = (active: boolean) =>
  cn(
    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-label-md outline-none transition-colors duration-fast",
    "focus-visible:ring-[3px] focus-visible:ring-ring",
    active ? "bg-background text-foreground shadow-xs" : "hover:bg-background/70 hover:text-foreground",
  );

// Dernière page de l'app visitée avant d'entrer dans les paramètres : « Retour à l'app » y ramène.
let lastAppHref: string = routes.accueil;

export function ProtoSidebar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const inSettings = pathname.startsWith(routes.parametres);
  useEffect(() => {
    if (!inSettings) lastAppHref = search ? `${pathname}?${search}` : pathname;
  }, [inSettings, pathname, search]);
  return inSettings ? <SettingsSidebar pathname={pathname} /> : <AppSidebar pathname={pathname} />;
}

/** Menu des paramètres : remplace le menu de l'app. Retour à l'app en tête, puis les sections par famille. */
function SettingsSidebar({ pathname }: { pathname: string }) {
  const flags = useSettingsFlags();
  return (
    <nav aria-label="Paramètres" className="flex h-full w-60 shrink-0 flex-col gap-5 overflow-y-auto px-3 py-4 text-sidebar-foreground">
      <div className="flex flex-col gap-3">
        <Link href={lastAppHref} className={itemClass(false)}>
          <ArrowLeft aria-hidden className="icon-md" />
          Retour à l’app
        </Link>
        <h1 className="px-3 text-heading-sm text-foreground">Paramètres</h1>
      </div>
      {SETTINGS.map((g) => (
        <div key={g.group} className="flex flex-col gap-1">
          <h2 className="px-3 pb-1 text-label-sm text-muted-foreground">{g.group}</h2>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((it) => {
              const href = settingsHref(it.id);
              const active = pathname === href;
              return (
                <li key={it.id}>
                  <Link href={href} aria-current={active ? "page" : undefined} className={cn(itemClass(active), "py-2")}>
                    <span className="flex-1 truncate">{it.label}</span>
                    {flags[it.id] && <span aria-label={flags[it.id]} title={flags[it.id]} className="size-2 shrink-0 rounded-full bg-warning" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function AppSidebar({ pathname }: { pathname: string }) {
  const db = useDb();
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
