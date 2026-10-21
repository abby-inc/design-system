"use client";

import { Trash2 } from "lucide-react";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Mobile : la même Dialog, forme feuille du bas imposée (presentation), ouverte dans un écran de téléphone. */
export function DialogPhoneDemo() {
  return (
    <PhoneFrame title="Brouillons" subtitle="3 factures">
      {(screen) => (
        <Dialog presentation="sheet">
          <DialogTrigger asChild>
            <Button variant="outline" tone="destructive">
              Supprimer le brouillon
            </Button>
          </DialogTrigger>
          <DialogContent container={screen}>
            <DecorativeIcon tone="destructive" icon={<Trash2 />} />
            <DialogTitle>Supprimer ce brouillon ?</DialogTitle>
            <DialogDescription>Le brouillon sera supprimé définitivement. Vous ne pourrez pas le récupérer.</DialogDescription>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Annuler</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button tone="destructive">Supprimer</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </PhoneFrame>
  );
}
