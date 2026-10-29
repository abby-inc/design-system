// Données de démo de la boîte de réception, des comptes et des documents (sujet boite-documents-comptes).
// Swan ne porte ni catégorie, ni TVA, ni justificatif : ils vivent ici, sur la transaction (contrat, section 2).
// Montants en euros ; signe moins U+2212 à l'affichage pour les débits (CA6).

export type TypeCompte = "pro" | "banque" | "manuel";

export type Compte = {
  id: string;
  type: TypeCompte;
  nom: string;
  detail: string;
  /** Pas de solde pour la saisie manuelle : ce n'est pas un vrai compte (jamais additionné aux autres, D11). */
  solde: number | null;
};

export const COMPTES: Compte[] = [
  {
    id: "pro",
    type: "pro",
    nom: "Compte pro",
    detail: "FR76 •••• 4821",
    solde: 12480.32,
  },
  {
    id: "banque",
    type: "banque",
    nom: "Crédit Agricole",
    detail: "Connecté · synchronisé il y a 2 h",
    solde: 3210.55,
  },
  {
    id: "manuel",
    type: "manuel",
    nom: "Saisie manuelle",
    detail: "Tu ajoutes tes entrées et sorties",
    solde: null,
  },
];

export const ONGLETS_COMPTE: Record<
  TypeCompte,
  { id: string; libelle: string }[]
> = {
  pro: [
    { id: "transactions", libelle: "Transactions" },
    { id: "virements", libelle: "Virements" },
    { id: "cartes", libelle: "Cartes" },
    { id: "rib", libelle: "RIB" },
  ],
  banque: [
    { id: "transactions", libelle: "Transactions" },
    { id: "rib", libelle: "RIB" },
  ],
  manuel: [{ id: "transactions", libelle: "Transactions" }],
};

export const CATEGORIES = [
  "Prestation",
  "Vente",
  "Logiciels",
  "Matériel",
  "Assurance",
  "Télécom",
  "Repas d’affaires",
  "Déplacements",
  "Frais bancaires",
  "Cotisations URSSAF",
  "Personnel",
] as const;

export const TAUX_TVA = ["20 %", "10 %", "5,5 %", "0 %", "Sans TVA"] as const;

export type Transaction = {
  id: string;
  compte: string;
  jour: string;
  /** Libellé brut de la banque. */
  libelle: string;
  /** Nom lisible (contrepartie). */
  nom: string;
  montant: number;
  categorie: string;
  /** Catégorie proposée par Abby, à confirmer (D7). */
  aConfirmer?: boolean;
  tva: string;
  justificatif: "joint" | "manquant" | "facture";
  /** Facture émise ou reçue rapprochée. */
  facture?: string;
};

export const TRANSACTIONS: Transaction[] = [
  {
    id: "t1",
    compte: "pro",
    jour: "Aujourd’hui",
    libelle: "CB ADOBE *CREATIVE CLD",
    nom: "Adobe",
    montant: -59.99,
    categorie: "Logiciels",
    aConfirmer: true,
    tva: "20 %",
    justificatif: "manquant",
  },
  {
    id: "t2",
    compte: "pro",
    jour: "Aujourd’hui",
    libelle: "VIR SEPA ASNL ASSOCIATION",
    nom: "Asnl",
    montant: 4500,
    categorie: "Prestation",
    tva: "Sans TVA",
    justificatif: "facture",
    facture: "F-2026-090",
  },
  {
    id: "t3",
    compte: "pro",
    jour: "Hier",
    libelle: "PRLV SEPA FREE PRO 0034857",
    nom: "Free Pro",
    montant: -39.99,
    categorie: "Télécom",
    aConfirmer: true,
    tva: "20 %",
    justificatif: "facture",
    facture: "Facture reçue FP-88213",
  },
  {
    id: "t4",
    compte: "pro",
    jour: "Hier",
    libelle: "CB LE PETIT ZINC PARIS 11",
    nom: "Le Petit Zinc",
    montant: -48.5,
    categorie: "Repas d’affaires",
    aConfirmer: true,
    tva: "10 %",
    justificatif: "manquant",
  },
  {
    id: "t5",
    compte: "banque",
    jour: "Lundi 20 oct.",
    libelle: "PRLV HISCOX ASSURANCE RC",
    nom: "Hiscox",
    montant: -32.4,
    categorie: "Assurance",
    aConfirmer: true,
    tva: "Sans TVA",
    justificatif: "joint",
  },
  {
    id: "t6",
    compte: "pro",
    jour: "Lundi 20 oct.",
    libelle: "CB SNCF CONNECT",
    nom: "SNCF",
    montant: -86,
    categorie: "Déplacements",
    aConfirmer: true,
    tva: "10 %",
    justificatif: "manquant",
  },
  {
    id: "t7",
    compte: "banque",
    jour: "Lundi 20 oct.",
    libelle: "VIR STUDIO VALLEE SARL",
    nom: "Studio Vallée",
    montant: 3450,
    categorie: "Prestation",
    tva: "Sans TVA",
    justificatif: "facture",
    facture: "F-2026-089",
  },
  {
    id: "t8",
    compte: "pro",
    jour: "Vendredi 17 oct.",
    libelle: "CB LDLC.COM",
    nom: "LDLC",
    montant: -1289.9,
    categorie: "Matériel",
    aConfirmer: true,
    tva: "20 %",
    justificatif: "joint",
  },
  {
    id: "t9",
    compte: "pro",
    jour: "Vendredi 17 oct.",
    libelle: "FRAIS TENUE DE COMPTE",
    nom: "Frais de tenue de compte",
    montant: -6,
    categorie: "Frais bancaires",
    tva: "Sans TVA",
    justificatif: "joint",
  },
  {
    id: "t10",
    compte: "manuel",
    jour: "Samedi 18 oct.",
    libelle: "Vente marché du samedi",
    nom: "Vente marché du samedi",
    montant: 320,
    categorie: "Vente",
    tva: "Sans TVA",
    justificatif: "joint",
  },
  {
    id: "t11",
    compte: "manuel",
    jour: "Mercredi 15 oct.",
    libelle: "Achat fournitures",
    nom: "Achat fournitures",
    montant: -24.9,
    categorie: "Matériel",
    tva: "20 %",
    justificatif: "manquant",
  },
];

export function montantTexte(montant: number, signe = true) {
  const abs = Math.abs(montant).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (!signe) return `${abs} €`;
  return `${montant < 0 ? "−" : "+"}${abs} €`;
}

/* ---------- Boîte de réception ---------- */

export type TypeElement =
  | "facture-refusee"
  | "transactions"
  | "declaration"
  | "facture-recue"
  | "justificatifs"
  | "facture-payee"
  | "facture-acceptee"
  | "compte-pro"
  | "seuil-tva"
  | "tache";

export type Element = {
  id: string;
  type: TypeElement;
  source:
    "Facturation" | "Comptes" | "Déclarations" | "Compte pro" | "Premiers pas";
  quand: string;
  titre: string;
  resume: string;
  /** À traiter (une décision t'attend). Sinon : information d'Abby si `information`, activité (ce qui s'est passé)
   * sinon. Onglets de la Boîte : Tout, À traiter, Informations, Activité (retour du 28/10). */
  aTraiter: boolean;
  information?: boolean;
  /** Échéance proche : mise en avant. */
  urgent?: boolean;
  /** Date limite affichée à côté de l'état quand l'élément est urgent (« Avant le 31 oct. »). */
  echeance?: string;
  montant?: number;
};

export const ELEMENTS_ACTIF: Element[] = [
  {
    id: "declaration",
    type: "declaration",
    source: "Déclarations",
    quand: "Ce matin",
    titre: "Déclaration Urssaf du 3e trimestre prête",
    resume: "Préparée à partir de tes 7 factures payées",
    aTraiter: true,
    urgent: true,
    echeance: "31 oct.",
    montant: 9850,
  },
  {
    id: "refus-091",
    type: "facture-refusee",
    source: "Facturation",
    quand: "Il y a 2 h",
    titre: "Studio Vallée a refusé la facture F-2026-091",
    resume: "1 450,00 € facturés pour 1 250,00 € au devis",
    aTraiter: true,
    montant: 1450,
  },
  {
    id: "transactions",
    type: "transactions",
    source: "Comptes",
    quand: "Cette semaine",
    titre: "6 transactions à confirmer",
    resume: "Abby a proposé une catégorie et une TVA pour chacune",
    aTraiter: true,
  },
  {
    id: "recue-fp",
    type: "facture-recue",
    source: "Facturation",
    quand: "Hier",
    titre: "Facture reçue de Free Pro",
    resume: "39,99 €, rapprochée du prélèvement d’hier",
    aTraiter: true,
    montant: 39.99,
  },
  {
    id: "justificatifs",
    type: "justificatifs",
    source: "Comptes",
    quand: "Lundi",
    titre: "4 justificatifs manquants",
    resume: "Dépose-les en vrac, Abby les rattache",
    aTraiter: true,
  },
  {
    id: "paye-090",
    type: "facture-payee",
    source: "Facturation",
    quand: "Aujourd’hui",
    titre: "Asnl a payé la facture F-2026-090",
    resume: "4 500,00 € reçus sur le compte pro",
    aTraiter: false,
    montant: 4500,
  },
  {
    id: "accepte-087",
    type: "facture-acceptee",
    source: "Facturation",
    quand: "Hier",
    titre: "Jean-Philippe Lemaire-Dubreuil a accepté F-2026-087",
    resume: "1 200,00 €, paiement attendu le 30 oct.",
    aTraiter: false,
    montant: 1200,
  },
  {
    id: "seuil-tva",
    type: "seuil-tva",
    source: "Déclarations",
    quand: "Lundi",
    titre: "77 % du seuil de franchise de TVA atteint",
    resume: "28 860,00 € encaissés en 2026 sur 37 500,00 €",
    aTraiter: false,
    information: true,
  },
];

/** Information d'Abby (onglet Informations) : le seuil de franchise en base de TVA, suivi sur l'année. */
export const SEUIL_TVA = {
  encaisse: 28860,
  seuil: 37500,
  majore: 41250,
};

export const MOTIF_REFUS =
  "Bonjour, le montant ne correspond pas à notre devis D-2026-014 signé le 2 octobre. Merci de nous renvoyer une facture corrigée.";

export const DECLARATION = {
  periode: "3e trimestre 2026",
  echeance: "31 octobre",
  ca: 9850,
  cotisations: 2413.25,
  factures: 7,
};

/* ---------- Documents ---------- */

export type Document = {
  id: string;
  famille: "abby" | "mes-fichiers";
  titre: string;
  periode: string;
  etat: string;
  /** État qui demande une action : mis en avant. */
  attention?: boolean;
  /** Nature du document, pour le classement (variantes de Documents). */
  type:
    | "Livres"
    | "Déclarations"
    | "Attestations"
    | "Factures"
    | "Bilans"
    | "Mes fichiers";
  /** Période de rattachement, pour la vue par période. */
  groupe:
    | "Octobre 2026"
    | "3e trimestre 2026"
    | "Année 2026"
    | "Année 2025"
    | "Mes fichiers";
  /** Action proposée quand le document demande quelque chose. */
  action?: string;
};

export const DOCUMENTS: Document[] = [
  {
    id: "livre-recettes",
    famille: "abby",
    titre: "Livre des recettes",
    periode: "2026",
    etat: "À jour, 42 lignes",
    type: "Livres",
    groupe: "Année 2026",
  },
  {
    id: "livre-achats",
    famille: "abby",
    titre: "Livre des achats",
    periode: "2026",
    etat: "6 transactions à confirmer",
    attention: true,
    type: "Livres",
    groupe: "Année 2026",
    action: "Confirmer 6 transactions",
  },
  {
    id: "declaration-ca",
    famille: "abby",
    titre: "Déclaration de chiffre d’affaires",
    periode: "3e trimestre 2026",
    etat: "Prête à valider",
    attention: true,
    type: "Déclarations",
    groupe: "3e trimestre 2026",
    action: "Valider la déclaration",
  },
  {
    id: "attestation",
    famille: "abby",
    titre: "Attestation de vigilance URSSAF",
    periode: "Octobre 2026",
    etat: "À jour",
    type: "Attestations",
    groupe: "Octobre 2026",
  },
  {
    id: "recap",
    famille: "abby",
    titre: "Récapitulatif annuel",
    periode: "2025",
    etat: "Définitif",
    type: "Bilans",
    groupe: "Année 2025",
  },
  {
    id: "factures-emises",
    famille: "abby",
    titre: "Factures émises",
    periode: "2026",
    etat: "18 factures",
    type: "Factures",
    groupe: "Année 2026",
  },
  {
    id: "factures-recues",
    famille: "abby",
    titre: "Factures reçues",
    periode: "2026",
    etat: "7 factures",
    type: "Factures",
    groupe: "Année 2026",
  },
  {
    id: "contrat-sv",
    famille: "mes-fichiers",
    titre: "Contrat Studio Vallée",
    periode: "Ajouté le 2 sept.",
    etat: "PDF, 240 Ko",
    type: "Mes fichiers",
    groupe: "Mes fichiers",
  },
  {
    id: "insee",
    famille: "mes-fichiers",
    titre: "Avis de situation INSEE",
    periode: "Ajouté le 14 janv.",
    etat: "PDF, 96 Ko",
    type: "Mes fichiers",
    groupe: "Mes fichiers",
  },
  {
    id: "rc-pro",
    famille: "mes-fichiers",
    titre: "Attestation d’assurance RC Pro",
    periode: "Ajouté le 3 mars",
    etat: "PDF, 180 Ko",
    type: "Mes fichiers",
    groupe: "Mes fichiers",
  },
];

/** Lignes du livre des recettes : chacune mène à sa transaction source (CA5). */
export const LIVRE_RECETTES = [
  {
    date: "27 oct.",
    libelle: "Asnl, facture F-2026-090",
    mode: "Virement",
    montant: 4500,
    transaction: "t2",
  },
  {
    date: "20 oct.",
    libelle: "Studio Vallée, facture F-2026-089",
    mode: "Virement",
    montant: 3450,
    transaction: "t7",
  },
  {
    date: "18 oct.",
    libelle: "Vente marché du samedi",
    mode: "Espèces",
    montant: 320,
    transaction: "t10",
  },
  {
    date: "9 oct.",
    libelle: "Jean-Philippe Lemaire-Dubreuil, facture F-2026-084",
    mode: "Virement",
    montant: 950,
    transaction: null,
  },
  {
    date: "2 oct.",
    libelle: "Atelier Nord, facture F-2026-082",
    mode: "Carte",
    montant: 630,
    transaction: null,
  },
];
