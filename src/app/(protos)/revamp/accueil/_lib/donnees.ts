// Données de démo de l'accueil : personas (D5), maturité, formule, compte pro. Rien n'est importé de l'onboarding :
// l'état de sortie de l'onboarding (situations A à D, formule) est recopié ici sous forme de personas.

export type PersonaId =
  | "micro"
  | "micro-tva"
  | "micro-sap"
  | "micro-tva-sap"
  | "societe"
  | "rien"
  | "creation";
export type Maturite = "premier-jour" | "actif";
export type Formule = "essai" | "gratuite" | "creation";
/**
 * États du compte pro, d'après Swan (sources/swan.md du sujet boîte-documents-comptes) : non ouvert, pièces demandées
 * (WaitingForInformation), vérification en cours (Pending, compte limité), ouvert, suspendu, refusé.
 */
export type ComptePro =
  "non-ouvert" | "pieces" | "en-cours" | "ouvert" | "suspendu" | "refuse";
/** Place des premiers pas au premier jour (Q12) : a dans À faire, b tuile à part, c groupe épinglé. */
export type PistePremiersPas = "a" | "b" | "c";
export type Pilier = "facturer" | "argent" | "documents";

export const PERSONAS: {
  id: PersonaId;
  libelle: string;
  entreprise: string;
  aide: string;
}[] = [
  {
    id: "micro",
    libelle: "Micro sans rien",
    entreprise: "Romain Saguin EI",
    aide: "Franchise de TVA, pas de SAP",
  },
  {
    id: "micro-tva",
    libelle: "Micro en TVA",
    entreprise: "Romain Saguin EI",
    aide: "Redevable de la TVA",
  },
  {
    id: "micro-sap",
    libelle: "Micro en SAP",
    entreprise: "Romain Saguin EI",
    aide: "Services à la personne",
  },
  {
    id: "micro-tva-sap",
    libelle: "Micro en TVA et SAP",
    entreprise: "Romain Saguin EI",
    aide: "TVA et services à la personne",
  },
  {
    id: "societe",
    libelle: "Autre entreprise",
    entreprise: "Studio Saguin SAS",
    aide: "Société ou EI au réel",
  },
  {
    id: "rien",
    libelle: "Rien",
    entreprise: "Entreprise à renseigner",
    aide: "Entreprise non trouvée ou en immatriculation (B, C)",
  },
  {
    id: "creation",
    libelle: "Création d'entreprise",
    entreprise: "Création en cours",
    aide: "Formule de création payée (D)",
  },
];

export const PRENOM = "Romain";
export const NOM_COMPLET = "Romain Saguin";

export type Tache = {
  id: string;
  titre: string;
  /** Pourquoi maintenant : une échéance, ou la section où elle se fait. */
  raison: string;
  /** Échéance proche : la raison passe en avertissement. */
  urgente?: boolean;
  pilier: Pilier;
  /** Tâche de démarrage (ancienne checklist) : sert aux pistes de premiers pas. */
  premierPas?: boolean;
  /** Obligation : pas d'« Ignorer ». */
  obligation?: boolean;
  /** Préparée par Abby (inversion de la charge) : l'utilisateur n'a plus qu'à valider. */
  preparee?: boolean;
};

// Premiers pas (ancienne checklist, getGuideSteps), réordonnés par persona (contrat, section 4).
const PP = {
  efacture: {
    id: "efacture",
    titre: "Activer la facturation électronique",
    raison: "Obligatoire en 2026",
    pilier: "facturer",
    premierPas: true,
    obligation: true,
  },
  facture: {
    id: "facture",
    titre: "Créer ma première facture",
    raison: "Facturation",
    pilier: "facturer",
    premierPas: true,
  },
  factureTest: {
    id: "facture",
    titre: "Créer ma première facture",
    raison: "En mode test, sans SIRET",
    pilier: "facturer",
    premierPas: true,
  },
  urssaf: {
    id: "urssaf",
    titre: "Connecter mon compte URSSAF",
    raison: "Pour préparer vos déclarations",
    pilier: "documents",
    premierPas: true,
  },
  seuils: {
    id: "seuils",
    titre: "Activer les alertes de seuils",
    raison: "Plafond de chiffre d’affaires",
    pilier: "argent",
    premierPas: true,
  },
  tva: {
    id: "tva",
    titre: "Configurer ma TVA",
    raison: "Taux et régime",
    pilier: "facturer",
    premierPas: true,
  },
  avance: {
    id: "avance",
    titre: "Activer l’avance immédiate",
    raison: "Vos clients paient 50 %",
    pilier: "facturer",
    premierPas: true,
  },
  clientUrssaf: {
    id: "client-urssaf",
    titre: "Synchroniser un client URSSAF",
    raison: "Avance immédiate",
    pilier: "facturer",
    premierPas: true,
  },
  demande: {
    id: "demande",
    titre: "Envoyer ma première demande",
    raison: "Avance immédiate",
    pilier: "facturer",
    premierPas: true,
  },
  banque: {
    id: "banque",
    titre: "Connecter ma banque",
    raison: "Vos transactions arrivent seules",
    pilier: "argent",
    premierPas: true,
  },
  entreprise: {
    id: "entreprise",
    titre: "Renseigner mon entreprise",
    raison: "SIRET, adresse, activité",
    pilier: "documents",
    premierPas: true,
    obligation: true,
  },
  declarer: {
    id: "declarer",
    titre: "Déclarer mon entreprise",
    raison: "Formulaire guidé, 10 minutes",
    pilier: "documents",
    premierPas: true,
    obligation: true,
    urgente: true,
  },
} satisfies Record<string, Tache>;

const PREMIERS_PAS: Record<PersonaId, Tache[]> = {
  micro: [PP.efacture, PP.facture, PP.urssaf, PP.seuils, PP.banque],
  "micro-tva": [PP.efacture, PP.tva, PP.facture, PP.urssaf, PP.banque],
  "micro-sap": [
    PP.efacture,
    PP.avance,
    PP.clientUrssaf,
    PP.demande,
    PP.urssaf,
    PP.seuils,
  ],
  "micro-tva-sap": [PP.efacture, PP.tva, PP.avance, PP.clientUrssaf, PP.urssaf],
  societe: [PP.efacture, PP.tva, PP.facture, PP.banque],
  rien: [PP.entreprise, PP.factureTest, PP.banque],
  creation: [PP.declarer],
};

// Utilisateur actif : ce qu'Abby a préparé (inversion de la charge), par persona.
const PREPAREES: Record<PersonaId, Tache[]> = {
  micro: [
    {
      id: "decl-ca",
      titre: "Déclaration de chiffre d’affaires prête à valider",
      raison: "Échéance 31 oct.",
      urgente: true,
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "justif",
      titre: "3 transactions sans justificatif",
      raison: "Comptes",
      pilier: "argent",
      preparee: true,
    },
    {
      id: "relance",
      titre: "Relancer la facture F-2026-087",
      raison: "En retard de 62 jours",
      pilier: "facturer",
      preparee: true,
    },
  ],
  "micro-tva": [
    {
      id: "decl-tva",
      titre: "Déclaration de TVA prête à valider",
      raison: "Échéance 24 oct.",
      urgente: true,
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "decl-ca",
      titre: "Déclaration de chiffre d’affaires prête à valider",
      raison: "Échéance 31 oct.",
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "justif",
      titre: "3 transactions sans justificatif",
      raison: "Comptes",
      pilier: "argent",
      preparee: true,
    },
  ],
  "micro-sap": [
    {
      id: "decl-ca",
      titre: "Déclaration de chiffre d’affaires prête à valider",
      raison: "Échéance 31 oct.",
      urgente: true,
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "avance-ok",
      titre: "2 demandes d’avance immédiate validées",
      raison: "Paiement sous 4 jours",
      pilier: "facturer",
      preparee: true,
    },
    {
      id: "attestation",
      titre: "Attestations fiscales 2025 prêtes",
      raison: "À envoyer à 6 clients",
      pilier: "documents",
      preparee: true,
    },
  ],
  "micro-tva-sap": [
    {
      id: "decl-tva",
      titre: "Déclaration de TVA prête à valider",
      raison: "Échéance 24 oct.",
      urgente: true,
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "avance-ok",
      titre: "2 demandes d’avance immédiate validées",
      raison: "Paiement sous 4 jours",
      pilier: "facturer",
      preparee: true,
    },
    {
      id: "justif",
      titre: "3 transactions sans justificatif",
      raison: "Comptes",
      pilier: "argent",
      preparee: true,
    },
  ],
  societe: [
    {
      id: "decl-tva",
      titre: "Déclaration de TVA prête à valider",
      raison: "Échéance 24 oct.",
      urgente: true,
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "recue",
      titre: "Facture reçue de Free Pro à rapprocher",
      raison: "Facturation électronique",
      pilier: "facturer",
      preparee: true,
    },
    {
      id: "justif",
      titre: "3 transactions sans justificatif",
      raison: "Comptes",
      pilier: "argent",
      preparee: true,
    },
  ],
  rien: [
    {
      id: "siret",
      titre: "Renseigner mon SIRET",
      raison: "Pour sortir du mode test",
      pilier: "documents",
      obligation: true,
      preparee: true,
    },
    {
      id: "relance",
      titre: "Relancer la facture d’essai F-TEST-002",
      raison: "Facture d’essai",
      pilier: "facturer",
      preparee: true,
    },
  ],
  creation: [
    {
      id: "greffe",
      titre: "Votre dossier est au greffe",
      raison: "SIRET attendu sous 5 jours",
      pilier: "documents",
      preparee: true,
    },
  ],
};

export function premiersPas(persona: PersonaId) {
  return PREMIERS_PAS[persona];
}

export function tachesPreparees(persona: PersonaId) {
  return PREPAREES[persona];
}

/** Tâche ajoutée selon l'état du compte pro (Q14 : ouverture en cours = une tâche, jamais un solde à zéro). */
export function tacheComptePro(compte: ComptePro): Tache | null {
  if (compte === "pieces")
    return {
      id: "kyc",
      titre: "Envoyer la pièce demandée pour mon compte pro",
      raison: "Justificatif de domicile",
      pilier: "argent",
      urgente: true,
    };
  if (compte === "en-cours")
    return {
      id: "kyc",
      titre: "Vérification de mon compte pro en cours",
      raison: "Moins de 72 h ouvrées",
      pilier: "argent",
    };
  if (compte === "suspendu")
    return {
      id: "kyc",
      titre: "Mon compte pro est suspendu",
      raison: "Pièce à fournir",
      pilier: "argent",
      urgente: true,
      obligation: true,
    };
  return null;
}

export type Facture = {
  numero: string;
  client: string;
  montant: string;
  statut: "retard" | "envoyee" | "brouillon";
  echeance?: string;
};

export const FACTURES: Facture[] = [
  {
    numero: "F-2026-087",
    client: "Jean-Philippe Lemaire-Dubreuil",
    montant: "1 200,00 €",
    statut: "retard",
    echeance: "22 août",
  },
  {
    numero: "F-2026-089",
    client: "Studio Vallée",
    montant: "3 450,00 €",
    statut: "envoyee",
    echeance: "12 nov.",
  },
  {
    numero: "F-2026-090",
    client: "Asnl",
    montant: "4 500,00 €",
    statut: "brouillon",
  },
];

export const FACTURES_TEST: Facture[] = [
  {
    numero: "F-TEST-002",
    client: "Client d’essai",
    montant: "800,00 €",
    statut: "envoyee",
    echeance: "30 oct.",
  },
];

export type Transaction = {
  libelle: string;
  date: string;
  montant: string;
  credit: boolean;
};

// Signe moins U+2212 pour les débits (CA6), jamais un tiret.
export const TRANSACTIONS: Transaction[] = [
  { libelle: "Asnl", date: "21 oct.", montant: "+4 500,00 €", credit: true },
  { libelle: "Adobe", date: "19 oct.", montant: "−59,99 €", credit: false },
  { libelle: "Free Pro", date: "15 oct.", montant: "−39,99 €", credit: false },
];

export const DOCUMENTS: { titre: string; detail: string }[] = [
  {
    titre: "Déclaration de chiffre d’affaires",
    detail: "T3 2026, préparée par Abby",
  },
  { titre: "Livre des recettes", detail: "2026, à jour" },
  { titre: "Attestation de vigilance", detail: "URSSAF, octobre 2026" },
];

/** Chiffre d'affaires mensuel (12 mois, novembre à octobre), en euros. */
export const CA_MENSUEL = [
  2100, 2900, 2400, 3600, 3100, 3900, 3300, 4200, 3800, 4100, 4675, 3150,
];
export const MOIS = [
  "N",
  "D",
  "J",
  "F",
  "M",
  "A",
  "M",
  "J",
  "J",
  "A",
  "S",
  "O",
];
export const CA_ANNEE = "41 225,00 €";
export const PLAFOND_MICRO = { encaisse: 41225, plafond: 77700 };
export const SOLDE = "12 480,32 €";

export const ESSAI = { restants: 12, total: 14 };
