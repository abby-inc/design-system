import { ComponentDoc } from "@/components/docs/doc-page";
import { Preview } from "@/components/docs/preview";
import { PaymentFormAppDemo, PaymentFormDemo, PaymentFormStates } from "./demo";

const USAGE = [
  ["Utiliser pour", "Payer une formule déjà choisie, dans le panneau du Paywall : formule et prix, ce qui est inclus, code promo, moyens de paiement."],
  ["Ne pas utiliser pour", "Comparer des formules → Plan Card. Présenter une offre sans paiement → Offer."],
];

const A11Y = [
  ["Titre", "Le nom de la formule est un titre de niveau 2 : on y saute directement avec un lecteur d'écran (logiciel qui lit la page à voix haute)."],
  ["Prix barré", "L'ancien prix est lu « au lieu de 89,00 € », puis le nouveau prix : le barré seul ne se lit pas."],
  ["Champs de carte", "Chacun a un nom lu par les lecteurs d'écran (numéro, date d'expiration, cryptogramme) et l'autocomplete de carte (cc-number, cc-exp, cc-csc) : le navigateur ou le téléphone peut remplir la carte enregistrée."],
  ["Code promo", "Entrée applique le code sans payer. Un code refusé est annoncé tout de suite, avec un message qui dit quoi faire ; le code appliqué est annoncé aussi. Le focus va sur « retirer » après l'application."],
  ["Étapes", "Après « Payer par carte », le focus va sur le numéro de carte ; au retour, sur « Payer par carte ». En erreur, sur le premier champ à corriger."],
  ["Retour", "La flèche s'appelle « Retour » (ou « Revenir au choix du moyen de paiement » depuis la carte)."],
  ["Cible tactile", "Dans l'app (platform=\"app\"), chaque commande se touche sur 44 × 44 px au moins : boutons de 52 px, et une zone invisible élargie autour de « Appliquer », « retirer » et de la flèche, sans changer leur dessin."],
];

const PROPS = [
  ["plan", "{ name, price, oldPrice?, mention?, features? }"],
  ["step · defaultStep · onStepChange", "choice (Google Pay, PayPal ou carte, défaut) · card (champs de la carte)"],
  ["onBack", "Affiche la flèche de retour ; depuis la carte, elle revient au choix tout seul"],
  ["promo", "{ code, label } : code appliqué, ancien prix barré dans plan.oldPrice"],
  ["onApplyPromo · onRemovePromo · promoError", "Champ Code promo, lien « retirer », message de refus"],
  ["onGooglePay · onPayPal · onCardSubmit", "Les trois moyens de paiement ; onCardSubmit reçoit { number, expiry, cvc, save } après la vérification de forme"],
  ["cardErrors", "Erreurs du prestataire, par champ : { number?, expiry?, cvc? }"],
  ["loading", "Paiement en cours : boutons en chargement, tout le panneau inactif"],
  ["headingLevel", "Niveau du titre : 2 (défaut) ou 3, selon la page"],
  ["platform", "web (défaut) : boutons de 42 px · app : boutons de 52 px, zones de toucher de 44 px"],
  ["footnote", "Ligne de réassurance en bas"],
];

export default function PaymentFormPage() {
  return (
    <ComponentDoc
      group="Organismes"
      title="Payment Form"
      intro="Le panneau de paiement du Paywall : formule, prix, ce qui est inclus, code promo, puis Google Pay, PayPal ou la carte."
      usage={USAGE}
      variants={{
        description: "Deux étapes : le choix du moyen de paiement, puis les champs de la carte. Essayez le code FACTURE40, puis Payer par carte.",
        children: (
          <Preview
            className="grid items-start gap-10 lg:grid-cols-2"
            code={`<PaymentForm
  plan={{ name: "Création Pro", price: "89,00 €", mention: "…", features: [...] }}
  onBack={retour}
  onApplyPromo={appliquer}
  onGooglePay={…} onPayPal={…} onCardSubmit={payer}
  footnote="Paiement sécurisé · Vous déclarez votre entreprise juste après"
/>`}
          >
            <div className="flex flex-col gap-3">
              <p className="text-label-sm text-muted-foreground">Choix du moyen</p>
              <PaymentFormDemo />
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-label-sm text-muted-foreground">Carte</p>
              <PaymentFormDemo defaultStep="card" />
            </div>
          </Preview>
        ),
      }}
      extras={[
        {
          title: "Dans l'app",
          description:
            "Avec platform=\"app\", Google Pay, PayPal, « Payer par carte » et « Payer 89,00 € » passent à 52 px, comme les autres actions principales de l'app. « Appliquer », « retirer » et la flèche gardent leur dessin, mais se touchent sur 44 × 44 px. Les champs de la carte restent à 42 px : Input n'a qu'une taille. Sur le web, rien ne change.",
          children: (
            <Preview code={`<PaymentForm platform="app" … />`}>
              <PaymentFormAppDemo />
            </Preview>
          ),
        },
        {
          title: "Données de carte",
          description:
            "Le composant vérifie seulement la forme (champs remplis, mois de 01 à 12, date non passée). Les champs de carte ne doivent pas faire transiter le numéro par les serveurs d'Abby : en production, les remplacer par les champs hébergés du prestataire de paiement, habillés aux couleurs du design system. À valider avec l'équipe technique.",
          children: (
            <Preview code={`<PaymentForm cardErrors={{ number: "Votre banque a refusé la carte : essayez-en une autre" }} … />`}>
              <p className="text-body-sm text-muted-foreground">
                Les erreurs renvoyées par le prestataire (carte refusée, fonds insuffisants) passent par cardErrors, champ par champ.
              </p>
            </Preview>
          ),
        },
      ]}
      states={{
        description: "Code appliqué : le code en badge, l'ancien prix barré, un lien pour le retirer. Code refusé : message sous le champ, qui disparaît dès qu'on retape. Paiement en cours : tout le panneau est inactif. Carte refusée : message sous le champ concerné.",
        children: (
          <Preview code={`<PaymentForm promo={{ code: "FACTURE40", label: "−40 % appliqués" }} … />
<PaymentForm promoError="Ce code n'existe pas ou a expiré : vérifiez-le, ou continuez sans" … />
<PaymentForm loading … />
<PaymentForm cardErrors={{ number: "…" }} … />`}>
            <PaymentFormStates />
          </Preview>
        ),
      }}
      content="Le bouton dit le montant : « Payer 89,00 € ». La mention dit ce qui suit le paiement (« Abby Pro inclus 6 mois puis 22,80 €/mois, sans engagement »). La ligne du bas rassure en une phrase. Trois lignes d'inclus au plus."
      doDont={[
        { do: "Google Pay en premier, puis PayPal, puis la carte.", dont: "Les champs de carte d'emblée : la plupart paient en un clic." },
        { do: "Le montant dans le bouton de la carte.", dont: "« Valider » : on ne sait pas ce qui sera débité." },
        { do: "Un message qui dit quoi faire quand le code est refusé.", dont: "Effacer le code refusé sans rien dire." },
      ]}
      a11y={A11Y}
      props={PROPS}
    />
  );
}
