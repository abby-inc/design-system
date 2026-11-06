"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { CARD_PLANS } from "../../../_backend/banking";
import { actions } from "../../../_data/store";
import type { CardContract } from "../../../_data/types";
import { CardVisual, hasLivePhysical, PerkList } from "./shared";

/** Panneau Contrat (D-10085, D-13302) et résiliation (D-9876, D-13376 à D-13379). */
export function ContractPanel({ contract, open, onClose }: { contract: CardContract; open: boolean; onClose: () => void }) {
  const [terminating, setTerminating] = useState(false);
  const p = CARD_PLANS[contract.plan];
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right">
        <SheetTitle>Contrat</SheetTitle>
        <SheetDescription className="sr-only">Formule de votre carte et ce qu&apos;elle comprend</SheetDescription>
        <SheetBody className="gap-6">
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted p-4">
            <div className="flex flex-col gap-1">
              <span className="text-label-lg text-foreground">{p.label}</span>
              <span className="text-body-sm text-muted-foreground">{p.price}</span>
            </div>
            <CardVisual plan={contract.plan} bare />
          </div>
          <section className="flex flex-col gap-3">
            <h3 className="text-label-lg text-foreground">Compris avec votre carte</h3>
            <PerkList plan={contract.plan} />
          </section>
        </SheetBody>
        <SheetFooter className="justify-start">
          <Button variant="link" tone="destructive" onClick={() => setTerminating(true)}>
            Résilier le contrat
          </Button>
        </SheetFooter>
        {terminating && (
          <TerminateDialog
            withPhysical={hasLivePhysical(contract)}
            onCancel={() => setTerminating(false)}
            onDone={() => {
              setTerminating(false);
              onClose();
            }}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

const accepted = (s: string) => ["RESILIER", "RÉSILIER"].includes(s.trim());

function TerminateDialog({ withPhysical, onCancel, onDone }: { withPhysical: boolean; onCancel: () => void; onDone: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [sending, setSending] = useState(false);
  const bullets = withPhysical
    ? [
        "La carte virtuelle et la carte physique sont résiliées ensemble. Elles partagent un même contrat.",
        "Les abonnements et paiements récurrents rattachés à ces cartes seront refusés.",
        "Les cartes seront désactivées d'Apple Pay et de Google Pay.",
      ]
    : ["Les abonnements et paiements récurrents rattachés à cette carte seront refusés.", "La carte sera désactivée d'Apple Pay et de Google Pay."];

  const submit = async () => {
    if (!accepted(value)) {
      setError(true);
      return;
    }
    setSending(true);
    // Sans SCA. Échec : la modale reste ouverte (le toast vient du store).
    const res = await actions.banking.terminateContract();
    setSending(false);
    if (res) onDone();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && !sending && onCancel()}>
      <DialogContent>
        <DialogTitle>Résilier le contrat</DialogTitle>
        <DialogDescription>
          Cette action est immédiate et ne peut pas être annulée. Vous ne pourrez pas commander une nouvelle carte avant 30 jours.
        </DialogDescription>
        <DialogBody>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-body-sm text-foreground">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <Field label="Confirmation" required hint="Saisir RESILIER pour confirmer" error={error ? "Saisissez RESILIER pour confirmer" : undefined}>
              <Input
                value={value}
                placeholder="Saisir RESILIER pour confirmer"
                autoComplete="off"
                onChange={(e) => {
                  setValue(e.target.value);
                  setError(false);
                }}
              />
            </Field>
          </form>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" disabled={sending} onClick={onCancel}>
            Annuler
          </Button>
          <Button tone="destructive" loading={sending} onClick={submit}>
            Résilier le contrat
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
