"use client";

import { useRef, type ReactNode } from "react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";

// Confirmation bloquante (specs 4.2 « déjà sur Abby », 4.4 « Vous compléterez plus tard ») : Dialog du DS, qui se
// rend en feuille du bas sous 640 px (Figma). Icône sur pastille en tête (Figma).

type ConfirmationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titre: string;
  description: ReactNode;
  /** Icône lucide-react, sur pastille neutre au-dessus du titre. */
  icone?: ReactNode;
  /** Les deux boutons, l'action principale en dernier : le pied les range selon la plateforme. */
  actions: ReactNode;
};

export function Confirmation({ open, onOpenChange, titre, description, icone, actions }: ConfirmationProps) {
  // Ouverte sans déclencheur (croix d'une autre surcouche, choix d'une ligne) : à la fermeture, le focus revient à
  // l'élément qui l'avait avant l'ouverture, au lieu de tomber sur la page (review du 22/10, audit DS 30).
  const avant = useRef<HTMLElement | null>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={() => {
          avant.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={(event) => {
          if (avant.current?.isConnected) {
            event.preventDefault();
            avant.current.focus();
          }
        }}
      >
        {icone && <DecorativeIcon icon={icone} />}
        <DialogTitle>{titre}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <DialogFooter>{actions}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
