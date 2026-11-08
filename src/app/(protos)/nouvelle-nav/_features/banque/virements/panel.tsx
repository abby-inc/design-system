"use client";

import { useState } from "react";
import { CircleAlert, Info } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { rejectionMessage } from "../../../_backend/banking";
import { actions } from "../../../_data/store";
import type { Wire } from "../../../_data/types";
import { dateFr, dateTimeParis, eurosCents, formatIban } from "../format";
import { KindBadge, Meta, StatusBadge, WireLabel, sendTypeLabel } from "./shared";

/**
 * Panneau « Détail du virement » (§ 2) : historique (D-11848), programmé (D-11852) ou récurrent (D-11851).
 * Programmé et récurrent ont un bouton « Annuler » qui ouvre la modale de confirmation.
 */
export function WirePanel({ wire, onClose }: { wire: Wire | null; onClose: () => void }) {
  return (
    <Sheet open={!!wire} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-96">
        {wire && <Detail key={wire.id} wire={wire} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

function Detail({ wire, onClose }: { wire: Wire; onClose: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const upcoming = wire.status === "UPCOMING";
  const recurrent = wire.type === "RECURRENT";

  return (
    <>
      <SheetTitle>Détail du virement</SheetTitle>
      <SheetDescription className="sr-only">
        Virement de {eurosCents(wire.amount)} à {wire.beneficiary.name}
      </SheetDescription>
      <SheetBody className="gap-6">
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-muted p-6 text-center">
          {upcoming ? <KindBadge wire={wire} /> : <StatusBadge status={wire.status} />}
          <span className="text-heading-lg tabular-nums text-foreground">{eurosCents(wire.amount)}</span>
          <span className="text-body-sm text-muted-foreground">{wire.beneficiary.name}</span>
        </div>

        {wire.status === "REJECTED" && <Alert tone="destructive" icon={<Info />} description={rejectionMessage(wire.rejectionReason)} />}

        <dl className="flex flex-col gap-4">
          <Meta label="Bénéficiaire">{wire.beneficiary.name}</Meta>
          {/* Un récurrent jamais exécuté n'a qu'un IBAN masqué (« FR76…******434 ») : affiché tel quel. */}
          <Meta label="IBAN">{wire.beneficiary.iban.includes("*") ? wire.beneficiary.iban : formatIban(wire.beneficiary.iban)}</Meta>
          <Meta label="Montant">{eurosCents(wire.amount)}</Meta>
          {upcoming ? (
            <Meta label="Libellé">
              <WireLabel label={wire.label} />
            </Meta>
          ) : (
            wire.label && <Meta label="Libellé">{wire.label}</Meta>
          )}
          <Meta label="Type d’envoi">{sendTypeLabel(wire)}</Meta>
          {recurrent && wire.startDate && <Meta label="Date de début">{dateTimeParis(wire.startDate)}</Meta>}
          {recurrent && wire.endDate && <Meta label="Date de fin">{dateTimeParis(wire.endDate)}</Meta>}
          <Meta label={upcoming ? "Prochaine exécution" : "Date d’exécution"}>{dateTimeParis(wire.executionDate)}</Meta>
        </dl>
      </SheetBody>
      {upcoming && (
        <SheetFooter>
          <Button tone="destructive" onClick={() => setConfirming(true)}>
            Annuler
          </Button>
        </SheetFooter>
      )}
      {upcoming && <CancelDialog wire={wire} open={confirming} onOpenChange={setConfirming} onCanceled={onClose} />}
    </>
  );
}

/** Modales « Annuler ce virement programmé / récurrent ? » (§ 2.4, § 2.5). Sans SCA. */
function CancelDialog({
  wire,
  open,
  onOpenChange,
  onCanceled,
}: {
  wire: Wire;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCanceled: () => void;
}) {
  const [sending, setSending] = useState(false);
  const recurrent = wire.type === "RECURRENT";

  const confirm = async () => {
    setSending(true);
    // Toast de succès ou d'échec affiché par l'action ; en cas d'échec, on reste sur le détail.
    const res = await actions.banking.cancelWire(wire.id, recurrent);
    setSending(false);
    if (!res) return;
    onOpenChange(false);
    onCanceled();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !sending && onOpenChange(o)}>
      <DialogContent showClose={false}>
        <DecorativeIcon icon={<CircleAlert />} tone="destructive" size="md" roundness="round" />
        <DialogBody className="gap-2">
          <DialogTitle className="pr-0">{recurrent ? "Annuler ce virement récurrent ?" : "Annuler ce virement programmé ?"}</DialogTitle>
          <DialogDescription>
            {recurrent
              ? "Plus aucun virement ne partira vers ce bénéficiaire. Les virements déjà envoyés ne sont pas affectés, et vous ne pourrez pas réactiver ce récurrent : il sera archivé."
              : `Le virement prévu le ${dateFr(wire.executionDate)} ne sera pas envoyé. Aucun montant ne sera débité.`}
          </DialogDescription>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={sending}>
              Conserver
            </Button>
          </DialogClose>
          <Button tone="destructive" loading={sending} onClick={confirm}>
            Confirmer l’annulation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
