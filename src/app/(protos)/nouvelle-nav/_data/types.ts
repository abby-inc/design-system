// Modèle de données du proto (spec §5), plus quelques champs utiles à l'affichage (marqués « ajout »).

export type AccountType = "manual" | "pro" | "bridge";

export interface Account {
  id: string;
  type: AccountType;
  name: string; // "Saisie manuelle", "Compte pro", "[Banque]"
  iban?: string; // pro et bridge
  createdAt: string;
  openingBalance: number; // ajout : solde avant la première transaction connue
}

export interface Transaction {
  id: string;
  accountId: string;
  date: string;
  label: string;
  amount: number; // positif = entrée, négatif = sortie
  status: "upcoming" | "booked";
  category?: string;
  categorySuggested?: string;
  categoryConfirmed: boolean;
  hasReceipt: boolean;
  invoiceId?: string;
}

export type InvoiceStatus = "draft" | "sent" | "accepted" | "refused" | "payment_pending" | "paid";

export interface InvoiceLine {
  label: string;
  quantity: number;
  unitPrice: number; // TTC, pour rester simple
}

export interface Invoice {
  id: string;
  number?: string; // absent tant que brouillon
  clientId: string;
  date?: string;
  dueDate?: string; // ajout
  amountTTC: number;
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

export interface Plan {
  tier: "free" | "pro";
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

export type ScenarioId = "nouvel" | "freelance" | "commercant";

/** Base de données du backend simulé. */
export interface Db {
  scenario: ScenarioId;
  plan: Plan;
  profileComplete: boolean;
  accounts: Account[];
  transactions: Transaction[];
  invoices: Invoice[];
  contacts: Contact[];
  quotes: Quote[];
  creditNotes: CreditNote[];
  articles: Article[];
  inbox: InboxEvent[];
  documents: GeneratedDocument[];
  seq: number;
}

export const CATEGORIES = [
  "Ventes",
  "Prestations de services",
  "Achats de marchandises",
  "Fournitures",
  "Logiciels et abonnements",
  "Déplacements",
  "Repas",
  "Télécom",
  "Loyer",
  "Honoraires",
  "Frais bancaires",
  "Cotisations sociales",
  "Autres",
] as const;
