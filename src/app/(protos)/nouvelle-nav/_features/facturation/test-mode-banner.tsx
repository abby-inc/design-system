"use client";

import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { toast } from "../../_data/store";

/**
 * Bandeau « mode test » de la vue Facturation (Linear D-2442), présent dès la première facture test.
 * V1 : bandeau + fenêtre d'information. La confirmation, la numérotation et la bascule réelle arrivent avec le
 * chantier de création de facture.
 */
export function TestModeBanner() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Alert
        tone="success"
        icon={<FlaskConical />}
        title="Tu es en mode test"
        description="Tes factures sont fictives : elles ne sont pas envoyées à tes clients."
        action={
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Passer en facturation réelle
          </Button>
        }
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DecorativeIcon icon={<FlaskConical />} tone="highlight" size="lg" />
          <DialogTitle>Tu es en mode test</DialogTitle>
          <DialogDescription>
            Tes factures sont fictives et ne partent pas chez tes clients. En facturation réelle, elles sont numérotées,
            envoyées et suivies jusqu’au paiement. Ce choix est définitif.
          </DialogDescription>
          <DialogBody />
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Fermer
            </Button>
            <Button
              onClick={() => {
                setOpen(false);
                toast("Le passage en facturation réelle arrive avec le nouveau flux de création.", "info");
              }}
            >
              Passer en facturation réelle
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
