"use client";

import { useState } from "react";
import { BrandGrid } from "@/components/ui/brand-grid";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Mascotte } from "@/components/ui/mascotte";
import { ModalStack, ModalStackBody, ModalStackContent } from "@/components/ui/modal-stack";
import { PaymentForm, type PaymentPromo } from "@/components/ui/payment-form";
import { Picto } from "@/components/ui/picto";
import { useAller } from "../_lib/aller";
import { LogoAbby } from "./logo-abby";
import { formule, RAPPEL_PAIEMENT, type FormuleId } from "../_lib/formules";
import { DEMO, payer } from "../_lib/mocks";
import { useMobile, usePlateforme } from "../_lib/proto";

// Specs 6.3 · Paiement, par-dessus l'écran des formules, avec un retour (Figma 302:48016 et 302:48603).
// Le panneau est le Payment Form du DS ; à côté, sur ordinateur, Billy et le dossier (Mascotte et Picto du DS).
// Prestataire, erreurs et code promo invalide : non définis (M8), simulés dans _lib/mocks.

const REMISE = 0.2;

function prixRemise(prix: string) {
  const valeur = Number.parseFloat(prix.replace(/\s/g, "").replace(",", ".").replace("€", ""));
  return `${(valeur * (1 - REMISE)).toFixed(2).replace(".", ",")} €`;
}

type PaiementProps = { formuleId: FormuleId | null; onOpenChange: (open: boolean) => void };

export function Paiement({ formuleId, onOpenChange }: PaiementProps) {
  const mobile = useMobile();
  const app = usePlateforme() === "app";
  const aller = useAller();
  const [promo, setPromo] = useState<PaymentPromo | undefined>();
  const [envoi, setEnvoi] = useState(false);
  const f = formule(formuleId ?? "pro");

  async function regler() {
    setEnvoi(true);
    await payer();
    setEnvoi(false);
    aller("confirme");
  }

  const formulaire = (
    <PaymentForm
      plan={{
        name: f.nom,
        price: promo ? prixRemise(f.prixPaiement) : f.prixPaiement,
        oldPrice: promo ? f.prixPaiement : undefined,
        mention: `${f.abonnement} inclus 6 mois puis ${f.mensuel}, sans engagement`,
        features: RAPPEL_PAIEMENT,
      }}
      onBack={mobile || app ? undefined : () => onOpenChange(false)}
      promo={promo}
      onApplyPromo={(code) => {
        // Seul le code de démo s'applique, majuscules ou non ; le message d'un code refusé n'est pas défini (M8).
        const saisi = code.trim().toUpperCase();
        if (saisi === DEMO.codePromo) setPromo({ code: saisi, label: "−20 % appliqués" });
      }}
      onRemovePromo={() => setPromo(undefined)}
      onGooglePay={regler}
      onPayPal={regler}
      onCardSubmit={regler}
      loading={envoi}
      footnote="Paiement sécurisé · Vous déclarez votre entreprise juste après"
    />
  );

  // Mobile (web mobile et app native, contrat § 4) : Modal Stack plein écran, fermée par la croix ; en tête, un
  // bandeau qui reprend le paywall web (trame BrandGrid, dossier et Billy), puis le Payment Form. Conçu pour le
  // mobile, absent des maquettes.
  if (mobile || app) {
    return (
      <ModalStack open={formuleId !== null} onOpenChange={onOpenChange}>
        <ModalStackContent title="Paiement">
          <ModalStackBody className="gap-6">
            <div aria-hidden className="relative -mx-4 h-40 shrink-0 overflow-hidden bg-canvas">
              <BrandGrid />
              <span className="ob-pop absolute top-6 left-8 -rotate-6">
                <Picto name="folder" color="fluo" size={96} />
              </span>
              <span className="ob-pop absolute right-2 -bottom-6" style={{ animationDelay: "120ms" }}>
                <Mascotte expression="clin-doeil" color="rose" size={130} className="max-w-none" />
              </span>
            </div>
            {formulaire}
          </ModalStackBody>
        </ModalStackContent>
      </ModalStack>
    );
  }

  return (
    <Dialog open={formuleId !== null} onOpenChange={onOpenChange}>
      {/*
        Gabarit Paywall du Figma (302:48292) : carte de 952 × 622 sur fond canvas, trame BrandGrid débordante,
        panneau du formulaire de 460 px (marge 16, padding 24), visuel de 436 px à droite où Billy (659 × 405)
        et le dossier (205 px) débordent, logo à la mascotte en haut à droite. Dialog élargie (audit DS).
      */}
      <DialogContent showClose={false} className="max-w-238 bg-canvas">
        <DialogTitle className="sr-only">Paiement de la formule {f.nom}</DialogTitle>
        <BrandGrid className="-inset-20" />
        <LogoAbby mascotte className="absolute top-4 right-4" />
        {/* -m-2 : le contenu de la Dialog a 24 px de marge, le panneau du Figma est à 16 px des bords. */}
        <div className="relative -m-2 flex min-h-147.5">
          <div className="w-115 shrink-0 rounded-3xl bg-background p-6">{formulaire}</div>
          <div aria-hidden className="relative ml-6 flex-1">
            <span className="ob-pop absolute top-55.5 -left-19.5" style={{ animationDelay: "120ms" }}>
              <Mascotte expression="clin-doeil" color="rose" size={405} className="max-w-none" />
            </span>
            <span className="ob-pop absolute top-16 left-9.75">
              <Picto name="folder" color="fluo" size={205} className="max-w-none" />
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
