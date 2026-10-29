"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useCadre } from "../_lib/cadre";

// Aperçu de la facture reçue (retour du 28/10 : « un vrai aperçu, cliquable pour la voir en grand »). La facture est
// dessinée à sa taille réelle de page (A4, 595 px de large) puis réduite en vignette ; un clic l'ouvre en grand dans une
// fenêtre. Le DS n'a pas de visionneuse de document : local, noté dans audit-ds.md.

const FACTURE = {
  fournisseur: "Free Pro",
  adresse: "8 rue de la Ville-l’Évêque, 75008 Paris",
  numero: "FP-88213",
  date: "26 octobre 2026",
  client: "Romain Saguin EI",
  lignes: [{ libelle: "Abonnement Freebox Pro, octobre 2026", ht: "33,33 €" }],
  ht: "33,33 €",
  tva: "6,66 €",
  ttc: "39,99 €",
  reglement: "Prélèvement le 27 octobre 2026",
};

/** La page de la facture, en 595 × 842 (A4 à 72 ppp). */
function PageFacture() {
  return (
    <div
      aria-hidden
      className="flex h-[842px] w-[595px] flex-col gap-10 bg-background p-12 text-foreground"
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-heading-md">{FACTURE.fournisseur}</span>
          <span className="text-body-xs text-muted-foreground">
            {FACTURE.adresse}
          </span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-heading-sm">Facture</span>
          <span className="text-body-sm">{FACTURE.numero}</span>
          <span className="text-body-xs text-muted-foreground">
            {FACTURE.date}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-body-xs text-muted-foreground">Facturé à</span>
        <span className="text-label-md">{FACTURE.client}</span>
      </div>
      <table className="w-full text-body-sm">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="pb-2 font-normal">Désignation</th>
            <th className="pb-2 text-right font-normal">Montant HT</th>
          </tr>
        </thead>
        <tbody>
          {FACTURE.lignes.map((l) => (
            <tr key={l.libelle} className="border-b border-border">
              <td className="py-3">{l.libelle}</td>
              <td className="py-3 text-right tabular-nums">{l.ht}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto flex w-56 flex-col gap-2 text-body-sm tabular-nums">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Total HT</dt>
          <dd>{FACTURE.ht}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">TVA 20 %</dt>
          <dd>{FACTURE.tva}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-label-md">
          <dt>Total TTC</dt>
          <dd>{FACTURE.ttc}</dd>
        </div>
      </dl>
      <p className="mt-auto text-body-xs text-muted-foreground">
        {FACTURE.reglement}
      </p>
    </div>
  );
}

/** Vignette de la facture (page réduite), cliquable : ouvre la facture en grand. */
export function ApercuFacture({ className }: { className?: string }) {
  const { conteneur } = useCadre();
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-label={`Voir la facture ${FACTURE.numero} en grand`}
        className={cn(
          "group relative h-[168px] w-[119px] shrink-0 overflow-hidden rounded-lg bg-background shadow-sm inset-ring inset-ring-border outline-none transition-shadow duration-fast hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring",
          className,
        )}
      >
        <span className="pointer-events-none absolute top-0 left-0 origin-top-left scale-[0.2]">
          <PageFacture />
        </span>
        <span className="absolute right-1.5 bottom-1.5 flex size-6 items-center justify-center rounded-full bg-background text-foreground opacity-0 shadow-sm transition-opacity duration-fast group-hover:opacity-100 group-focus-visible:opacity-100 [&_svg]:icon-xs">
          <Expand aria-hidden />
        </span>
      </button>
      <Dialog open={ouvert} onOpenChange={setOuvert}>
        <DialogContent container={conteneur} size="lg">
          <DialogTitle>
            Facture {FACTURE.numero}, {FACTURE.fournisseur}
          </DialogTitle>
          <DialogDescription>
            Datée du {FACTURE.date}, {FACTURE.ttc} TTC.
          </DialogDescription>
          <DialogBody className="flex flex-col items-center rounded-2xl bg-muted py-6">
            <div className="overflow-hidden rounded-lg shadow-md">
              <PageFacture />
            </div>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}
