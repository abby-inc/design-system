"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { DEFAULT_SETTINGS } from "../../../_backend/banking";
import { actions, toast } from "../../../_data/store";
import type { CardContract, CardSettings } from "../../../_data/types";
import { ProtoSwitch } from "../../../_ui/switch";
import { requestConsent } from "../consent";

/** Paramètres de paiement (D-9865, D-13323, D-13326) : un switch par réglage, communs à toutes les cartes. */
export function SettingsPanel({
  contract,
  plural,
  withPhysical,
  open,
  onClose,
}: {
  contract: CardContract;
  plural: boolean;
  withPhysical: boolean;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right">
        {open && <SettingsForm initial={contract.settings} plural={plural} withPhysical={withPhysical} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

const ROWS: { key: keyof CardSettings; label: string; description: string; physicalOnly?: boolean }[] = [
  { key: "online", label: "Paiement en ligne", description: "Autoriser les paiements sur les sites web et les applications mobiles" },
  {
    key: "atm",
    label: "Retraits aux distributeurs automatiques",
    description: "Autoriser le retrait d'espèces aux distributeurs automatiques",
    physicalOnly: true,
  },
  {
    key: "international",
    label: "Paiements internationaux",
    description: "Autoriser les paiements lorsque vous voyagez en dehors de votre pays de résidence",
  },
  { key: "nonEur", label: "Paiements hors EUR", description: "Autoriser les paiements dans des devises autres que l'euro" },
];

function SettingsForm({
  initial,
  plural,
  withPhysical,
  onClose,
}: {
  initial: CardSettings;
  plural: boolean;
  withPhysical: boolean;
  onClose: () => void;
}) {
  const [s, setS] = useState<CardSettings>(initial);
  const [sending, setSending] = useState(false);
  // Sans physique, le réglage des retraits est masqué ; sa valeur (par défaut) part quand même.
  const rows = ROWS.filter((r) => withPhysical || !r.physicalOnly);
  const isDefault = rows.every((r) => s[r.key] === DEFAULT_SETTINGS[r.key]);

  const save = async () => {
    setSending(true);
    const ok = await requestConsent(plural ? "Modifier les paramètres des cartes" : "Modifier les paramètres de la carte");
    if (!ok) {
      toast(
        plural
          ? "Les paramètres des cartes n'ont pas été mis à jour, veuillez recommencer"
          : "Les paramètres de la carte n'ont pas été mis à jour, veuillez recommencer",
        "destructive",
      );
    } else {
      await actions.banking.updateSettings({ ...s, ...(withPhysical ? {} : { atm: DEFAULT_SETTINGS.atm }) }, plural);
    }
    setSending(false);
    onClose();
  };

  return (
    <>
      <SheetTitle>{plural ? "Paramètres des cartes" : "Paramètres de la carte"}</SheetTitle>
      <SheetDescription className="sr-only">Réglages des paiements de la carte</SheetDescription>
      <SheetBody>
        {rows.map((r, i) => (
          <div key={r.key} className="flex flex-col gap-4">
            {i > 0 && <Separator spacing="none" />}
            <ProtoSwitch
              checked={s[r.key]}
              onCheckedChange={(v) => setS((x) => ({ ...x, [r.key]: v }))}
              label={r.label}
              description={r.description}
              disabled={sending}
            />
          </div>
        ))}
      </SheetBody>
      <SheetFooter>
        <Button variant="link" className="mr-auto" disabled={isDefault || sending} onClick={() => setS({ ...DEFAULT_SETTINGS })}>
          Réinitialiser les paramètres
        </Button>
        <Button variant="secondary" disabled={sending} onClick={onClose}>
          Annuler
        </Button>
        <Button loading={sending} onClick={save}>
          Enregistrer
        </Button>
      </SheetFooter>
    </>
  );
}
