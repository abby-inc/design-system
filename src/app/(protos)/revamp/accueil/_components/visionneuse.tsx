"use client";

import type { ReactNode } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCadre } from "../_lib/cadre";

// Visionneuse de document (retours du 29/10 : 960 px « trop grande », 440 px « trop petite », panneau à droite retenu).
// Sheet du DS à droite, pleine hauteur, élargi à 600 px : titre, une ligne de contexte, la page sur un fond gris (elle
// défile si elle dépasse), « Télécharger » en pied ; la page se lit comme dans un lecteur de PDF. Dans l'app, le Dialog
// s'ouvre en feuille du bas. Le DS n'a pas de visionneuse : composant local, noté dans audit-ds.md (point 17).

export function VisionneuseDocument({
  open,
  onOpenChange,
  titre,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titre: string;
  description: string;
  /** La page du document, 500 px de large au plus (largeur utile moins le cadre gris). */
  children: ReactNode;
}) {
  const { conteneur, app } = useCadre();
  const telecharger = (
    <Button variant="outline" iconLeft={<Download />}>
      Télécharger
    </Button>
  );
  if (!app)
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" container={conteneur} className="max-w-150">
          <SheetTitle>{titre}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
          <SheetBody className="flex justify-center rounded-2xl bg-muted p-4">
            <div className="overflow-hidden rounded-md shadow-sm">
              {children}
            </div>
          </SheetBody>
          <SheetFooter>{telecharger}</SheetFooter>
        </SheetContent>
      </Sheet>
    );
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      presentation={app ? "sheet" : undefined}
    >
      <DialogContent container={conteneur}>
        <DialogTitle>{titre}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <DialogBody className="flex justify-center rounded-2xl bg-muted p-4">
          <div className="overflow-hidden rounded-md shadow-sm">{children}</div>
        </DialogBody>
        <DialogFooter>{telecharger}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
