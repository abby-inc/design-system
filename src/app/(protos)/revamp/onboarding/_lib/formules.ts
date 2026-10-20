// Formules de création d'entreprise (specs 6.1 à 6.3) : textes et prix des specs, tels quels.

export type FormuleId = "start" | "pro" | "business";

export type Formule = {
  id: FormuleId;
  nom: string;
  nomCourt: string;
  prix: string;
  /** Prix au format du paiement (« 89,00 € »). */
  prixPaiement: string;
  mensuel: string;
  abonnement: string;
  inclus: string[];
  /** Première ligne de l'inclus qui renvoie au comparatif (« Tout de Start »). */
  renvoi?: string;
  enAvant?: boolean;
};

export const FORMULES: Formule[] = [
  {
    id: "start",
    nom: "Création Start",
    nomCourt: "Start",
    prix: "59 €",
    prixPaiement: "59,00 €",
    mensuel: "13,20 €/mois",
    abonnement: "Abby Start",
    inclus: ["Dossier juridique complet", "Immatriculation auprès du greffe", "Garantie anti-rejet", "Abby Start pendant 6 mois"],
  },
  {
    id: "pro",
    nom: "Création Pro",
    nomCourt: "Pro",
    prix: "89 €",
    prixPaiement: "89,00 €",
    mensuel: "22,80 €/mois",
    abonnement: "Abby Pro",
    renvoi: "Tout de Start",
    inclus: ["Obtention de l’ACRE", "Traitement express en 24 h", "Abby Pro pendant 6 mois"],
    enAvant: true,
  },
  {
    id: "business",
    nom: "Création Business",
    nomCourt: "Business",
    prix: "129 €",
    prixPaiement: "129,00 €",
    mensuel: "46,80 €/mois",
    abonnement: "Abby Business",
    renvoi: "Tout de Pro",
    inclus: ["Accompagnement prioritaire", "Toutes les fonctionnalités", "Abby Business pendant 6 mois"],
  },
];

export const formule = (id: FormuleId) => FORMULES.find((f) => f.id === id) ?? FORMULES[1];

/** Prestations rappelées au paiement (specs 6.3). */
export const RAPPEL_PAIEMENT = ["Dossier juridique complet", "Immatriculation auprès du greffe", "Garantie anti-rejet"];

type Ligne = { titre: string; detail: string; inclus: [boolean, boolean, boolean] };

/** Comparatif (specs 6.2) : Start, Pro, Business. */
export const COMPARATIF: { section: string; lignes: Ligne[] }[] = [
  {
    section: "Statuts",
    lignes: [
      {
        titre: "Dossier juridique complet",
        detail: "Formulaire P0 complété et tous les documents juridiques nécessaires à la création de la micro-entreprise",
        inclus: [true, true, true],
      },
      {
        titre: "Vérification du dossier",
        detail: "Nos formalistes vérifient et valident votre dossier, et vous contactent au besoin",
        inclus: [true, true, true],
      },
    ],
  },
  {
    section: "Nos experts juridiques prennent en charge votre dossier",
    lignes: [
      {
        titre: "Immatriculation auprès du greffe",
        detail: "Nous faisons les démarches nécessaires pour immatriculer votre entreprise auprès du greffe",
        inclus: [true, true, true],
      },
      { titre: "Garantie anti-rejet", detail: "Nos experts gèrent tous les cas de rejet du greffe", inclus: [true, true, true] },
      {
        titre: "Obtention du Kbis et du SIRET",
        detail: "Nous effectuons toutes les démarches jusqu’à l’obtention de votre numéro SIRET",
        inclus: [true, true, true],
      },
      { titre: "Obtention de l’ACRE", detail: "Nous complétons votre demande d’ACRE à votre place", inclus: [false, true, true] },
      {
        titre: "Traitement express (24 h)",
        detail: "Dossier traité sous 24 h. L’obtention du SIRET prend en moyenne 8 jours",
        inclus: [false, true, true],
      },
    ],
  },
  {
    section: "Logiciel de gestion",
    lignes: [
      { titre: "Abby Start pendant 6 mois", detail: "Les fonctionnalités essentielles pour gérer votre entreprise", inclus: [true, true, true] },
      { titre: "Abby Pro pendant 6 mois", detail: "Gérer votre entreprise le plus simplement possible", inclus: [false, true, true] },
      { titre: "Abby Business pendant 6 mois", detail: "Toutes les fonctionnalités d’Abby, sans limite", inclus: [false, false, true] },
    ],
  },
];

/** Les trois étapes de la création (specs 6.1), au-dessus des formules sur le web et dans l'app. */
export const ETAPES_CREATION = [
  { titre: "Vous choisissez votre formule", detail: "Paiement sécurisé, sans engagement" },
  { titre: "Vous déclarez votre entreprise", detail: "Dix minutes sur un formulaire guidé, juste après le paiement" },
  { titre: "Votre dossier part au greffe", detail: "Vous recevez votre SIRET, garantie anti-rejet" },
];
