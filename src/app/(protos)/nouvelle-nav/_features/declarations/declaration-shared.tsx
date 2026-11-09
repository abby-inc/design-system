"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatAmount } from "../../_data/format";
import { actions, toast, useDb } from "../../_data/store";
import type { Declaration } from "../../_data/types";

// Les déclarations n'ont pas de page à elles : celles à faire arrivent dans la Boîte de réception, celles déposées
// sont rangées dans Documents (dossier Déclarations). Ici, les pièces communes.

export function declarationLabel(d: Pick<Declaration, "kind" | "period">) {
  const what = { urssaf: "URSSAF", tva: "de TVA", ir: "de revenus", nova: "NOVA (services à la personne)" }[d.kind];
  return `Déclaration ${what} · ${d.period}`;
}

export /** Connexion du compte URSSAF (une fois) : SIRET et date de naissance, puis mandat de prélèvement. */
function UrssafConnect({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const [birth, setBirth] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Connecter votre compte URSSAF</DialogTitle>
        <DialogDescription>Abby utilise l’accès officiel de l’URSSAF (tierce déclaration). Vous pouvez le retirer à tout moment.</DialogDescription>
        <DialogBody className="gap-4">
          <Field label="SIRET">
            <Input value={db.company?.siret ?? ""} readOnly />
          </Field>
          <Field label="Date de naissance" hint="Pour vérifier que vous êtes bien le titulaire du compte.">
            <Input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} />
          </Field>
          <p className="text-body-sm text-muted-foreground">
            En continuant, vous autorisez aussi le prélèvement de vos cotisations (mandat SEPA) sur votre compte. Chaque prélèvement est annoncé avant.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            loading={busy}
            disabled={!birth}
            onClick={async () => {
              setBusy(true);
              const ok = await actions.updateTax({ urssafConnected: true, sepaMandate: true }, "Compte URSSAF connecté");
              setBusy(false);
              if (ok) onClose();
            }}
          >
            Connecter et autoriser
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Une valeur à reporter sur un site officiel, avec un bouton copier. */
export function CopyValue({ label, box, value, unit }: { label: string; box?: string; value: number; unit?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 inset-ring inset-ring-border">
      <span className="flex flex-col">
        <span className="text-body-sm text-foreground">{label}</span>
        {box && <span className="text-body-xs text-muted-foreground">Case {box}</span>}
      </span>
      <span className="flex items-center gap-2">
        <span className="text-label-md tabular-nums text-foreground">{unit ? `${String(value).replace(".", ",")} ${unit}` : formatAmount(value)}</span>
        <Button
          variant="ghost"
          size="xs"
          iconLeft={<Copy />}
          onClick={() => {
            void navigator.clipboard?.writeText(String(Math.round(value)));
            toast("Montant copié");
          }}
        >
          Copier
        </Button>
      </span>
    </div>
  );
}

