"use client";

import type { ReactNode } from "react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { useMobile } from "../_lib/proto";

// Confirmation bloquante (specs 4.2 « déjà sur Abby », 4.4 « Vous compléterez plus tard ») :
// Dialog sur ordinateur, Sheet par le bas sur mobile, comme le Figma. Icône sur pastille en tête (Figma).

type ConfirmationProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titre: string;
  description: ReactNode;
  /** Icône lucide-react, sur pastille neutre au-dessus du titre. */
  icone?: ReactNode;
  /** Les deux boutons, l'action principale en dernier (le pied les range selon la plateforme). */
  actions: ReactNode;
};

export function Confirmation({ open, onOpenChange, titre, description, icone, actions }: ConfirmationProps) {
  const mobile = useMobile();
  const pastille = icone ? <DecorativeIcon icon={icone} /> : null;

  if (mobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom">
          {pastille}
          <SheetTitle>{titre}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
          {/* Action Bar app : l'action principale passe en premier, en haut de la pile. */}
          <SheetFooter className="flex-col-reverse">{actions}</SheetFooter>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {pastille}
        <DialogTitle>{titre}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <DialogFooter>{actions}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
