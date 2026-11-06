"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, Landmark, Layers, Link2, PencilLine, Plus } from "lucide-react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { formatAmount } from "../../_data/format";
import { balance, totalBalance } from "../../_data/selectors";
import type { Account } from "../../_data/types";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";

export const ACCOUNT_ICON = { manual: <PencilLine />, pro: <Landmark />, bridge: <Link2 /> };
export const ALL = "tous";

/**
 * Sélecteur de compte dans le titre (pas de colonne « Mes comptes ») : il ne prend aucune place.
 * Avec un seul compte, il ne propose que « Ajouter un compte ». Avec plusieurs, « Tous les comptes » en tête.
 */
export function AccountSwitcher({
  accounts,
  current,
  title,
  onAdd,
}: {
  accounts: Account[];
  current: string;
  title: string;
  onAdd: () => void;
}) {
  const db = useDb();
  const router = useRouter();
  const multi = accounts.length > 1;
  const icon = current === ALL ? <Layers /> : ACCOUNT_ICON[accounts.find((a) => a.id === current)?.type ?? "manual"];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="-ml-2 flex items-center gap-3 rounded-xl px-2 py-1 text-left outline-none transition-colors duration-fast hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <DecorativeIcon icon={icon} size="md" />
          <span className="text-heading-md text-foreground">{title}</span>
          <ChevronDown aria-hidden className="icon-md text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-80">
        {multi && (
          <DropdownMenuItem
            icon={<Layers />}
            description={`${accounts.length} comptes`}
            trailing={<span className="tabular-nums">{formatAmount(totalBalance(db, accounts))}</span>}
            onSelect={() => router.push(routes.compte(ALL))}
            className={cn(current === ALL && "bg-popover-hover")}
          >
            Tous les comptes
          </DropdownMenuItem>
        )}
        {accounts.map((a) => (
          <DropdownMenuItem
            key={a.id}
            icon={ACCOUNT_ICON[a.type]}
            description={a.type === "manual" ? "Ajout à la main" : a.type === "pro" ? "Abby, avec Swan" : "Synchronisée avec Bridge"}
            trailing={<span className="tabular-nums">{formatAmount(balance(db, a.id))}</span>}
            onSelect={() => router.push(routes.compte(a.id))}
            className={cn(current === a.id && "bg-popover-hover")}
          >
            {a.name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem icon={<Plus />} onSelect={onAdd}>
          Ajouter un compte
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
