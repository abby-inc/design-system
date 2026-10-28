"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";

/**
 * Concept B « deux volets et tiroir » (critique du 28/10) : le détail s'ouvre en tiroir à droite, par-dessus la liste
 * qui garde toute la largeur. Non modal : la liste reste lisible et cliquable à gauche ; Échap ferme. Local au proto
 * (le Sheet du DS est modal et couvre la page) ; noté dans audit-ds.md si le concept est retenu.
 */
export function Tiroir({
  ouvert,
  onFermer,
  titre,
  children,
}: {
  ouvert: boolean;
  onFermer: () => void;
  titre: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!ouvert) return;
    const touche = (event: KeyboardEvent) => {
      if (event.key === "Escape") onFermer();
    };
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  }, [ouvert, onFermer]);
  if (!ouvert) return null;
  return (
    <aside
      aria-label={titre}
      className="absolute inset-y-0 right-0 z-10 flex w-[min(28rem,100%)] flex-col overflow-y-auto border-l border-border bg-background p-6 motion-safe:animate-[tiroir-entree_200ms_ease-out]"
    >
      <div className="flex justify-end">
        <IconButton
          variant="ghost"
          size="sm"
          aria-label="Fermer le détail"
          icon={<X />}
          onClick={onFermer}
        />
      </div>
      {children}
    </aside>
  );
}
