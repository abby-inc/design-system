// Modèle de données du proto (spec §5), plus quelques champs utiles à l'affichage (marqués « ajout »).

export type AccountType = "manual" | "pro" | "bridge";

export interface Account {
  id: string;
  type: AccountType;
  name: string; // "Saisie manuelle", "Compte pro", "[Banque]"
  iban?: string; // pro et bridge
  createdAt: string;
  openingBalance: number; // ajout : solde avant la première transaction connue
  lastSyncAt?: string; // ajout : pro et bridge, « Mis à jour à 11:13 »
  enabled?: boolean; // ajout : compte manuel activé par l'utilisateur (il existe toujours, mais reste caché tant qu'il ne sert pas)
}

/** Une ligne de ventilation : une part du montant, sa catégorie et son taux de TVA. */
export interface Split {
  category: string;
  amount: number; // même signe que la transaction
  vatRate?: number; // 0, 5.5, 10, 20 ; absent = non renseignée
}

export type PaymentMethod = "card" | "transfer" | "direct_debit" | "cash" | "check";

export interface Transaction {
  id: string;
  accountId: string;
  date: string;
  label: string;
  amount: number; // positif = entrée, négatif = sortie
  status: "upcoming" | "booked";
  category?: string; // catégorie principale (première ligne de ventilation)
  categorySuggested?: string; // entrée seulement (scénarios) : l'IA la pose comme catégorie, voir _backend/ai.ts
  categoryConfirmed: boolean; // la transaction a une catégorie (posée par Abby ou par l'utilisateur)
  hasReceipt: boolean;
  invoiceId?: string;
  // Ajouts (vue Transactions) :
  splits?: Split[]; // ventilation, au moins 2 lignes ; absente = une seule ligne (category + vatRate)
  vatRate?: number;
  paymentMethod?: PaymentMethod;
  counterparty?: string; // tiers : client ou fournisseur
  receiptName?: string;
  ai?: AiField[]; // champs remplis par Abby que l'utilisateur n'a pas encore touchés (tag « Suggérée »)
  aiSource?: AiSource; // d'où Abby a tiré ses suggestions : le libellé bancaire ou le justificatif lu
}

/** Champs qu'Abby peut remplir seule. */
export type AiField = "category" | "counterparty" | "receipt";
export type AiSource = "label" | "receipt" | "invoice";

export type InvoiceStatus = "draft" | "sent" | "accepted" | "refused" | "payment_pending" | "paid";

export interface InvoiceLine {
  label: string;
  quantity: number;
  unitPrice: number; // HT (TTC quand la facture n'a pas de TVA)
}

export interface Invoice {
  id: string;
  number?: string; // absent tant que brouillon
  clientId: string;
  date?: string;
  dueDate?: string; // ajout
  amountTTC: number;
  vatRate?: number; // taux de TVA des lignes ; absent = franchise de TVA (HT = TTC)
  paymentTermDays?: number; // délai de paiement : l'échéance se calcule à l'envoi (0 = à réception)
  note?: string; // mention libre imprimée sous les lignes
  status: InvoiceStatus;
  refusalReason?: string;
  receivingAccountId?: string; // déduit du RIB de la facture
  lines: InvoiceLine[]; // ajout
  history: { status: InvoiceStatus; at: string }[]; // ajout : frise du cycle de vie
}

export interface Contact {
  id: string;
  name: string;
  kind: "client" | "supplier";
  email?: string;
  type?: "particulier" | "entreprise";
  address?: string; // obligatoire sur une facture
}

export type InboxKind =
  | "invoice_accepted"
  | "invoice_refused"
  | "invoice_paid"
  | "transactions_to_confirm"
  | "receipts_missing"
  | "profile_incomplete";

export interface InboxEvent {
  id: string;
  createdAt: string;
  source: "facturation" | "comptes" | "profil";
  kind: InboxKind;
  refId?: string; // facture concernée
  txIds?: string[]; // ajout : lot de transactions concerné (digest, justificatifs)
  read: boolean;
  done: boolean;
}

export type DocumentKind = "livre_recettes" | "livre_achats" | "tva" | "attestation" | "recap_annuel";

export interface GeneratedDocument {
  id: string;
  kind: DocumentKind;
  period: string; // "2026", "T3 2026"
}

/** Plans Abby : compte pro dès Start, compta des comptes bancaires dès Pro, plusieurs banques en Business. */
export type PlanTier = "free" | "start" | "pro" | "business";
export interface Plan {
  tier: PlanTier;
}

// Listes simples de la V1 (Devis, Avoirs, Articles).
export interface Quote {
  id: string;
  number: string;
  clientId: string;
  date: string;
  amountTTC: number;
  status: "draft" | "sent" | "signed";
}
export interface CreditNote {
  id: string;
  number: string;
  clientId: string;
  date: string;
  amountTTC: number;
  invoiceNumber: string;
}
export interface Article {
  id: string;
  name: string;
  unitPrice: number;
  unit: string;
}

export type ScenarioId = "nouvel" | "freelance" | "commercant" | "multi" | "test";

/** Mode de facturation : absent tant que l'utilisateur n'a pas fait son premier choix (onboarding facturation). */
export type BillingMode = "test" | "real";

/** Base de données du backend simulé. */
export interface Db {
  scenario: ScenarioId;
  plan: Plan;
  profileComplete: boolean;
  billingMode?: BillingMode;
  accounts: Account[];
  transactions: Transaction[];
  invoices: Invoice[];
  contacts: Contact[];
  quotes: Quote[];
  creditNotes: CreditNote[];
  articles: Article[];
  inbox: InboxEvent[];
  documents: GeneratedDocument[];
  banking?: Banking; // compte pro : virements, cartes, RIB (absent tant qu'il n'y a pas de compte pro)
  seq: number;
}

// --- Compte pro : virements, cartes, RIB (jalons Wires, Cards, RIB Management du projet Linear « Compte pro ») ---

export type WireType = "INSTANT" | "STANDARD" | "UPCOMING" | "RECURRENT";
export type WireStatus = "UPCOMING" | "PENDING" | "BOOKED" | "REJECTED" | "CANCELED";
export type WireFrequency = "MONTHLY" | "WEEKLY" | "DAILY";

export interface Beneficiary {
  id: string;
  name: string;
  iban: string; // normalisé, sans espaces
  createdAt: string;
}

export interface Wire {
  id: string;
  type: WireType;
  status: WireStatus;
  beneficiary: { name: string; iban: string }; // nom au moment du virement
  amount: number; // positif, en euros
  label?: string;
  executionDate: string; // historique : date d'exécution ; programmé : date choisie ; récurrent : prochaine exécution
  origin?: "UPCOMING" | "RECURRENT"; // exécution issue d'un programmé ou d'un récurrent
  frequency?: WireFrequency;
  startDate?: string;
  endDate?: string;
  rejectionReason?: string; // code Swan brut
}

export type CardPlan = "STANDARD" | "PREMIUM";
export type CardStatus = "processing" | "to_activate" | "active" | "blocked" | "canceled";

export interface Card {
  id: string;
  kind: "virtual" | "physical";
  last4: string;
  status: CardStatus;
  blockedBy?: "user" | "pin" | "swan";
  pinUnlockAt?: string; // bloquée après 3 PIN : déblocage possible à partir de cette date
  canceledReason?: "fraud" | "undelivered";
  deliveryDate?: string;
  address?: string;
}

export interface SpendingLimit {
  amount: number;
  kind: "rolling" | "calendar";
  rollingPeriod: "day" | "week" | "month";
  rollingCount: number; // tous les N jours / N semaines
  calendarFrequency: "daily" | "weekly" | "monthly";
  weekday: number; // 1 = lundi … 7 = dimanche
  monthDay: number; // 1 … 31
  hour: number; // 0 … 23, heure de Paris
}

export interface CardSettings {
  online: boolean;
  atm: boolean;
  international: boolean;
  nonEur: boolean;
}

export interface CardContract {
  plan: CardPlan;
  cards: Card[];
  limit: SpendingLimit;
  spent: number;
  settings: CardSettings;
}

export interface BankDetails {
  bank: string;
  iban: string;
  bic: string;
}

export interface Banking {
  holder: string;
  bic: string;
  address: string;
  /** RIB des paramètres de paiement (factures) ; égal au RIB pro quand l'incitation a été acceptée. */
  billingRib?: BankDetails;
  ribBannerDismissedUntil?: string;
  beneficiaries: Beneficiary[];
  wires: Wire[];
  /** Intérêt déjà exprimé pour les virements internationaux / groupés (option grisée « Bientôt disponible »). */
  interest: { international: boolean; grouped: boolean };
  contract: CardContract | null;
  contractState: "none" | "active" | "swan_canceled" | "terminated";
  swanCanceledBoth?: boolean; // le contrat annulé par Swan avait aussi une physique
  terminatedUntil?: string; // carence de 30 jours après une résiliation
  companyAddress: string; // adresse de livraison par défaut
  holderPhone: string;
}

export const VAT_RATES = [20, 10, 5.5, 0] as const;

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  card: "Carte bancaire",
  transfer: "Virement",
  direct_debit: "Prélèvement",
  cash: "Espèces",
  check: "Chèque",
};

// Catégories : voir categories.ts (familles Professionnelles et Personnelles).
