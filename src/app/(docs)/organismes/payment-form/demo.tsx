"use client";

import { useState } from "react";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { PaymentForm, type PaymentPlan } from "@/components/ui/payment-form";

const FEATURES = ["Dossier juridique complet", "Immatriculation auprès du greffe", "Garantie anti-rejet"];
const MENTION = "Abby Pro inclus 6 mois puis 22,80 €/mois, sans engagement";
const FOOTNOTE = "Paiement sécurisé · Vous déclarez votre entreprise juste après";

/** Démo : FACTURE40 est accepté (−40 %), tout autre code est refusé. Les paiements ne partent pas. */
export function PaymentFormDemo({
  defaultStep = "choice",
  platform,
}: {
  defaultStep?: "choice" | "card";
  platform?: "web" | "app";
}) {
  const [promo, setPromo] = useState(false);
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState("");

  const plan: PaymentPlan = promo
    ? { name: "Création Pro", price: "53,40 €", oldPrice: "89,00 €", mention: MENTION, features: FEATURES }
    : { name: "Création Pro", price: "89,00 €", mention: MENTION, features: FEATURES };

  return (
    <div className="flex w-full flex-col gap-4">
      <PaymentForm
        plan={plan}
        defaultStep={defaultStep}
        platform={platform}
        onBack={() => setStatus("Retour à l'écran précédent")}
        promo={promo ? { code: "FACTURE40", label: "−40 % appliqués" } : undefined}
        promoError={error}
        onApplyPromo={(code) => {
          if (code === "FACTURE40") {
            setPromo(true);
            setError(undefined);
            setStatus("Code FACTURE40 appliqué : 53,40 € au lieu de 89,00 €");
          } else setError("Ce code n'existe pas ou a expiré : vérifiez-le, ou continuez sans");
        }}
        onRemovePromo={() => {
          setPromo(false);
          setStatus("Code retiré : 89,00 €");
        }}
        onGooglePay={() => setStatus("Google Pay s'ouvrirait ici")}
        onPayPal={() => setStatus("PayPal s'ouvrirait ici")}
        onCardSubmit={(card) => setStatus(`Paiement par carte envoyé${card.save ? ", carte enregistrée" : ""}`)}
        footnote={FOOTNOTE}
      />
      <p role="status" className="text-body-sm text-muted-foreground">
        {status}
      </p>
    </div>
  );
}

/** App : boutons en lg (52 px), dans un écran de téléphone. */
export function PaymentFormAppDemo() {
  return (
    <PhoneFrame title="Paiement" subtitle="Étape 4 sur 4">
      {() => <PaymentFormDemo platform="app" />}
    </PhoneFrame>
  );
}

const noop = () => {};

/** États figés pour la doc : code appliqué, code refusé, paiement en cours, carte refusée. */
export function PaymentFormStates() {
  const plan: PaymentPlan = { name: "Création Pro", price: "89,00 €", mention: MENTION, features: FEATURES.slice(0, 1) };
  return (
    <div className="grid w-full items-start gap-10 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <p className="text-label-sm text-muted-foreground">Code appliqué</p>
        <PaymentForm
          plan={{ ...plan, price: "53,40 €", oldPrice: "89,00 €" }}
          promo={{ code: "FACTURE40", label: "−40 % appliqués" }}
          onRemovePromo={noop}
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-label-sm text-muted-foreground">Code refusé</p>
        <PaymentForm plan={plan} onApplyPromo={noop} promoError="Ce code n'existe pas ou a expiré : vérifiez-le, ou continuez sans" />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-label-sm text-muted-foreground">Paiement en cours</p>
        <PaymentForm plan={plan} loading onApplyPromo={noop} />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-label-sm text-muted-foreground">Carte refusée par la banque</p>
        <PaymentForm
          plan={plan}
          defaultStep="card"
          cardErrors={{ number: "Votre banque a refusé la carte : essayez-en une autre, ou Google Pay" }}
        />
      </div>
    </div>
  );
}
