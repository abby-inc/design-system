"use client";

import { useRouter } from "next/navigation";
import { ChevronDown, Landmark, Layers, Link2, PencilLine, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
 * Pas de sous-titre par compte : le nom et le solde suffisent. « Renommer ce compte » est rangé en bas du menu.
 */
export function AccountSwitcher({
  accounts,
  current,
  title,
  onAdd,
  onRename,
}: {
  accounts: Account[];
  current: string;
  title: string;
  onAdd: () => void;
  /** Renommer le compte affiché : rangé dans ce menu plutôt qu'en bouton à côté du titre. */
  onRename?: () => void;
}) {
  const db = useDb();
  const router = useRouter();
  const multi = accounts.length > 1;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="-ml-2 flex items-center gap-2 rounded-lg px-2 py-1 text-left outline-none transition-colors duration-fast hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          <span className="text-heading-md text-foreground">{title}</span>
          <ChevronDown aria-hidden className="icon-md text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {/* Choix du compte : composant radio du DS (coche à droite), le solde en deuxième ligne. */}
        <DropdownMenuRadioGroup value={current} onValueChange={(v) => router.push(routes.compte(v))}>
          {multi && (
            <DropdownMenuRadioItem value={ALL} icon={<Layers />} description={formatAmount(totalBalance(db, accounts))}>
              Tous les comptes
            </DropdownMenuRadioItem>
          )}
          {accounts.map((a) => (
            <DropdownMenuRadioItem key={a.id} value={a.id} icon={ACCOUNT_ICON[a.type]} description={formatAmount(balance(db, a.id))}>
              {a.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <div role="separator" className="-mx-2 my-2 h-px bg-border" />
        <DropdownMenuItem icon={<Plus />} onSelect={onAdd}>
          Ajouter un compte
        </DropdownMenuItem>
        {onRename && (
          <DropdownMenuItem icon={<PencilLine />} onSelect={onRename}>
            Renommer ce compte
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
