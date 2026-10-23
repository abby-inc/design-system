"use client";

import { useState } from "react";
import { BrandGrid } from "@/components/ui/brand-grid";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Mascotte } from "@/components/ui/mascotte";
import { ModalStack, ModalStackBody, ModalStackContent } from "@/components/ui/modal-stack";
import { PaymentForm, type PaymentPromo } from "@/components/ui/payment-form";
import { Picto } from "@/components/ui/picto";
import { Logo } from "@/components/ui/logo";
import { useAller } from "../_lib/aller";
import { formule, RAPPEL_PAIEMENT, type FormuleId } from "../_lib/formules";
import { DEMO, payer } from "../_lib/mocks";
import { useLarge, useMobile, usePlateforme, useTailleBouton } from "../_lib/proto";
import { Confirmation } from "./confirmation";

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
  const large = useLarge();
  const app = usePlateforme() === "app";
  const aller = useAller();
  const [promo, setPromo] = useState<PaymentPromo | undefined>();
  const [envoi, setEnvoi] = useState(false);
  // Quitter le paiement demande une confirmation (retour de Romain, 21/10) : croix, Échap, retour ou clic dehors.
  const [quitter, setQuitter] = useState(false);
  const taille = useTailleBouton();
  const f = formule(formuleId ?? "pro");

  function changer(open: boolean) {
    if (open) onOpenChange(true);
    else if (!envoi) setQuitter(true);
  }

  // Textes absents des specs, validés par Romain le 22/10 (M17, D23).
  const confirmerSortie = (
    <Confirmation
      open={quitter}
      onOpenChange={setQuitter}
      titre="Quitter le paiement ?"
      description="Votre formule reste choisie : vous pourrez reprendre le paiement depuis cet écran."
      // Rester est l'action principale ; quitter, la secondaire (review du 22/10). Textes validés par Romain (D23).
      actions={
        <>
          <Button
            size={taille}
            variant="secondary"
            onClick={() => {
              setQuitter(false);
              onOpenChange(false);
            }}
          >
            Quitter le paiement
          </Button>
          <Button size={taille} onClick={() => setQuitter(false)}>
            Continuer le paiement
          </Button>
        </>
      }
    />
  );

  async function regler() {
    setEnvoi(true);
    await payer();
    setEnvoi(false);
    // Paiement fermé et code promo oublié avant de partir : un retour sur les formules ne le rouvre pas déjà rempli.
    setPromo(undefined);
    onOpenChange(false);
    aller("confirme", { remplacer: true });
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
      // App : actions de 52 px comme le reste de l'app (D12, point 34 de l'audit DS).
      platform={app ? "app" : "web"}
      onBack={mobile || app ? undefined : () => changer(false)}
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

  // Choix de Romain (21/10, direction B) : sous 1024 px, le Payment Form seul. Mobile (web mobile et app native) :
  // Modal Stack plein écran, le formulaire directement sous le titre « Paiement ».
  if (mobile || app) {
    return (
      <ModalStack open={formuleId !== null} onOpenChange={changer}>
        <ModalStackContent title="Paiement">
          <ModalStackBody className="gap-6">
            {formulaire}
            {confirmerSortie}
          </ModalStackBody>
        </ModalStackContent>
      </ModalStack>
    );
  }

  // Tablette (768 à 1023 px) : Dialog md, le formulaire seul, sans trame, Billy, dossier ni logo.
  if (!large) {
    return (
      <Dialog open={formuleId !== null} onOpenChange={changer}>
        <DialogContent size="md" showClose={false}>
          <DialogTitle className="sr-only">Paiement de la formule {f.nom}</DialogTitle>
          {formulaire}
          {confirmerSortie}
        </DialogContent>
      </Dialog>
    );
  }

  // Ordinateur (1024 px et plus) : inchangé.
  return (
    <Dialog open={formuleId !== null} onOpenChange={changer}>
      {/*
        Gabarit Paywall du Figma (302:48292) : carte de 952 × 622 sur fond canvas, trame BrandGrid débordante,
        panneau du formulaire de 460 px (marge 16, padding 24), visuel de 436 px à droite où Billy (659 × 405)
        et le dossier (205 px) débordent, logo à la mascotte en haut à droite. Dialog en taille lg (960 px).
      */}
      <DialogContent size="lg" showClose={false} className="bg-canvas">
        <DialogTitle className="sr-only">Paiement de la formule {f.nom}</DialogTitle>
        <BrandGrid className="-inset-20" />
        <Logo size="small" className="absolute top-4 right-4" />
        {/* -m-2 : le contenu de la Dialog a 24 px de marge, le panneau du Figma est à 16 px des bords. */}
        <div className="relative -m-2 flex min-h-147.5">
          <div className="w-115 shrink-0 rounded-3xl bg-background p-6">{formulaire}</div>
          {/* Visuel étendu jusqu'aux bords de la carte (-my-4 -mr-4) et coupé là : Billy déborde de la carte comme
              dans le Figma, sans ajouter de défilement dans la Dialog (6 px en bas, 113 px à droite, retour du 23/10).
              Positions décalées de 16 px vers le bas pour compenser le -my-4. */}
          <div aria-hidden className="relative -my-4 -mr-4 ml-6 flex-1 overflow-hidden rounded-r-3xl">
            <span className="ob-pop absolute top-59.5 -left-19.5" style={{ animationDelay: "120ms" }}>
              <Mascotte expression="clin-doeil" color="rose" size="hero" className="max-w-none" />
            </span>
            <span className="ob-pop absolute top-20 left-9.75">
              <Picto name="folder" color="fluo" size="hero" className="max-w-none" />
            </span>
          </div>
        </div>
        {confirmerSortie}
      </DialogContent>
    </Dialog>
  );
}
