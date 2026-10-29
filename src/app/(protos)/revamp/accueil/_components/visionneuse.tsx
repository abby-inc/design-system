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
import { useCadre } from "../_lib/cadre";

// Visionneuse de document (retour du 29/10 : « la modale de la facture est trop grande, il faut peut-être créer le
// composant »). Bâtie sur le Dialog du DS en taille md (440 px) : titre, une ligne de contexte, la page sur un fond gris,
// « Télécharger » en pied. La page est dessinée à la largeur du dialogue, lisible sans zoom. Le DS n'a pas de
// visionneuse : composant local, noté dans audit-ds.md (point 17), à créer dans le DS.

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
  /** La page du document, dessinée en 344 px de large (largeur utile du dialogue moins le cadre gris). */
  children: ReactNode;
}) {
  const { conteneur, app } = useCadre();
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      presentation={app ? "sheet" : undefined}
    >
      <DialogContent container={conteneur}>
        <DialogTitle>{titre}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <DialogBody className="flex justify-center rounded-2xl bg-muted p-6">
          <div className="overflow-hidden rounded-md shadow-sm">{children}</div>
        </DialogBody>
        <DialogFooter>
          <Button variant="outline" iconLeft={<Download />}>
            Télécharger
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
