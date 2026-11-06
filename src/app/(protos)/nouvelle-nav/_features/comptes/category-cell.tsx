"use client";

import { Check, ChevronDown, Sparkles } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { actions } from "../../_data/store";
import { CATEGORIES, PERSONAL_CATEGORY, type Transaction } from "../../_data/types";
import { Separator } from "@/components/ui/separator";
import { CategoryBadge } from "./category-badge";

/**
 * Catégorie modifiable depuis le tableau : la pastille ouvre la liste des catégories, un choix confirme.
 * Reste en simple pastille quand la modification ne se fait pas ici : ventilée (plusieurs lignes : détail),
 * perso, ou compta verrouillée (sous Pro).
 */
export function CategoryCell({ tx, locked }: { tx: Transaction; locked: boolean }) {
  const multi = (tx.splits?.length ?? 0) > 1;
  if (locked || multi) return <CategoryBadge tx={tx} locked={locked && !tx.categoryConfirmed} />;

  const current = tx.categoryConfirmed ? tx.category : undefined;
  const suggestion = !tx.categoryConfirmed ? tx.categorySuggested : undefined;
  const choose = (category: string) =>
    actions.saveTransaction(
      tx.id,
      { splits: [{ category, amount: tx.amount, vatRate: category === PERSONAL_CATEGORY ? undefined : tx.vatRate }] },
      `Catégorie « ${category} » enregistrée`,
    );

  return (
    // Le clic sur la catégorie ne doit pas ouvrir le panneau de la ligne.
    <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Changer la catégorie de ${tx.label}`}
            className="group/cat -mx-1 inline-flex max-w-full items-center gap-1 rounded-full px-1 py-0.5 outline-none transition-colors duration-fast hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <CategoryBadge tx={tx} />
            <ChevronDown aria-hidden className="icon-sm shrink-0 text-muted-foreground opacity-0 transition-opacity duration-fast group-hover/cat:opacity-100 group-focus-visible/cat:opacity-100 group-data-[state=open]/cat:opacity-100" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-64">
          {suggestion && (
            <DropdownMenuItem icon={<Sparkles />} description="Proposée par Abby" onSelect={() => choose(suggestion)}>
              {`Confirmer « ${suggestion} »`}
            </DropdownMenuItem>
          )}
          {CATEGORIES.map((c) => (
            c === PERSONAL_CATEGORY ? (
              <div key={c}>
                <Separator spacing="none" className="my-1" />
                <DropdownMenuItem
                  description="Reste dans la liste, sort de ta compta"
                  trailing={c === current ? <Check aria-hidden className="icon-sm" /> : undefined}
                  onSelect={() => choose(c)}
                >
                  {c}
                </DropdownMenuItem>
              </div>
            ) : (
            <DropdownMenuItem key={c} trailing={c === current ? <Check aria-hidden className="icon-sm" /> : undefined} onSelect={() => choose(c)}>
              {c}
            </DropdownMenuItem>
            )
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
