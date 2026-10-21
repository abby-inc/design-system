"use client";

import type { ReactNode } from "react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";

// Confirmation bloquante (specs 4.2 « déjà sur Abby », 4.4 « Vous compléterez plus tard ») : Responsive Dialog du
// DS, Dialog sur ordinateur et Sheet par le bas sur mobile (Figma). Icône sur pastille en tête (Figma).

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
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent>
        {icone && <DecorativeIcon icon={icone} />}
        <ResponsiveDialogTitle>{titre}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>{description}</ResponsiveDialogDescription>
        <ResponsiveDialogFooter>{actions}</ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
