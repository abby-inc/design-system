"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { isPersoCategory } from "../../_data/categories";
import { actions } from "../../_data/store";
import type { Transaction } from "../../_data/types";
import { CategoryBadge } from "./category-badge";
import { CategoryPicker } from "./category-picker";

/**
 * Catégorie modifiable depuis le tableau : la pastille ouvre le sélecteur, un choix enregistre.
 * Reste en simple pastille quand la modification se fait ailleurs : ventilée (détail) ou compta verrouillée (sous Pro).
 */
export function CategoryCell({ tx, locked }: { tx: Transaction; locked: boolean }) {
  const [open, setOpen] = useState(false);
  const multi = (tx.splits?.length ?? 0) > 1;
  if (locked || multi) return <CategoryBadge tx={tx} locked={locked && !tx.categoryConfirmed} />;

  const choose = (category: string) =>
    actions.saveTransaction(
      tx.id,
      { splits: [{ category, amount: tx.amount, vatRate: isPersoCategory(category) ? undefined : tx.vatRate }] },
      `Catégorie « ${category} » enregistrée`,
    );

  return (
    // Le clic sur la catégorie ne doit pas ouvrir le panneau de la ligne.
    <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label={`Changer la catégorie de ${tx.label}`}
        onClick={() => setOpen(true)}
        className="group/cat -mx-1 inline-flex max-w-full items-center gap-1 rounded-full px-1 py-0.5 outline-none transition-colors duration-fast hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <CategoryBadge tx={tx} />
        <ChevronDown aria-hidden className="icon-sm shrink-0 text-muted-foreground opacity-0 transition-opacity duration-fast group-hover/cat:opacity-100 group-focus-visible/cat:opacity-100" />
      </button>
      <CategoryPicker
        open={open}
        onOpenChange={setOpen}
        value={tx.categoryConfirmed ? tx.category : undefined}
        suggestion={!tx.categoryConfirmed ? tx.categorySuggested : undefined}
        onSelect={choose}
      />
    </div>
  );
}
