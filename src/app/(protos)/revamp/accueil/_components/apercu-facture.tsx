"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import { cn } from "@/lib/utils";
import { VisionneuseDocument } from "./visionneuse";

// Aperçu de la facture reçue (retour du 28/10 : « un vrai aperçu, cliquable pour la voir en grand »). La page est
// dessinée une seule fois, à la largeur de la visionneuse (344 px, format A4), lisible sans zoom ; la vignette la réduit.
// Un clic l'ouvre dans la visionneuse (visionneuse.tsx).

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
  reglement: "Prélevée le 27 octobre 2026",
};

/** La page de la facture, dessinée en 344 × 486 px (le rapport d'une page A4), agrandie ou réduite par `echelle`. */
function PageFacture({ echelle = 1 }: { echelle?: number }) {
  return (
    <div
      aria-hidden
      className="relative shrink-0"
      style={{ width: 344 * echelle, height: 486 * echelle }}
    >
      <div
        className="absolute top-0 left-0 flex h-[486px] w-[344px] origin-top-left flex-col gap-6 bg-background p-6 text-foreground"
        style={{ transform: `scale(${echelle})` }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-heading-sm">{FACTURE.fournisseur}</span>
            <span className="text-body-xs text-muted-foreground">
              {FACTURE.adresse}
            </span>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            <span className="text-label-md">Facture</span>
            <span className="text-body-xs">{FACTURE.numero}</span>
            <span className="text-body-xs text-muted-foreground">
              {FACTURE.date}
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-body-xs text-muted-foreground">Facturé à</span>
          <span className="text-label-sm">{FACTURE.client}</span>
        </div>
        <table className="w-full text-body-xs">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="pb-1.5 font-normal">Désignation</th>
              <th className="pb-1.5 text-right font-normal">Montant HT</th>
            </tr>
          </thead>
          <tbody>
            {FACTURE.lignes.map((l) => (
              <tr key={l.libelle} className="border-b border-border">
                <td className="py-2">{l.libelle}</td>
                <td className="py-2 text-right tabular-nums">{l.ht}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto flex w-36 flex-col gap-1.5 text-body-xs tabular-nums">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Total HT</dt>
            <dd>{FACTURE.ht}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">TVA 20 %</dt>
            <dd>{FACTURE.tva}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-1.5 text-label-sm">
            <dt>Total TTC</dt>
            <dd>{FACTURE.ttc}</dd>
          </div>
        </dl>
        <p className="mt-auto text-body-xs text-muted-foreground">
          {FACTURE.reglement}
        </p>
      </div>
    </div>
  );
}

/** Vignette de la facture (la page réduite), cliquable : l'ouvre dans la visionneuse. */
export function ApercuFacture({ className }: { className?: string }) {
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
        <span className="pointer-events-none absolute top-0 left-0">
          <PageFacture echelle={0.346} />
        </span>
        <span className="absolute right-1.5 bottom-1.5 flex size-6 items-center justify-center rounded-full bg-background text-foreground opacity-0 shadow-sm transition-opacity duration-fast group-hover:opacity-100 group-focus-visible:opacity-100 [&_svg]:icon-xs">
          <Expand aria-hidden />
        </span>
      </button>
      <VisionneuseDocument
        open={ouvert}
        onOpenChange={setOuvert}
        titre={`Facture ${FACTURE.numero}`}
        description={`${FACTURE.fournisseur}, datée du ${FACTURE.date}, ${FACTURE.ttc} TTC.`}
      >
        <PageFacture echelle={1.45} />
      </VisionneuseDocument>
    </>
  );
}
