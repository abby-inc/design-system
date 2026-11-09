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
  receivedInvoiceId?: string; // facture fournisseur électronique jointe comme justificatif
}

/** Champs qu'Abby peut remplir seule. */
export type AiField = "category" | "counterparty" | "receipt";
export type AiSource = "label" | "receipt" | "invoice" | "memory";

/**
 * Statuts des documents de vente. Facture et acompte : draft → sent → accepted → payment_pending → paid
 * (ou refused, cancelled si un avoir l'annule en entier). Devis : draft → sent → signed ou declined.
 * Avoir : draft → sent (émis).
 */
export type InvoiceStatus =
  | "draft"
  | "sent"
  | "accepted"
  | "refused"
  | "payment_pending"
  | "paid"
  | "cancelled"
  | "signed"
  | "declined";

/** Type de document de vente. Absent = facture. */
export type SalesDocType = "invoice" | "deposit" | "credit" | "quote";

export type LineKind = "service" | "goods" | "disbursement";

export interface InvoiceLine {
  label: string;
  quantity: number;
  unitPrice: number; // HT (TTC quand le document n'a pas de TVA)
  description?: string;
  unit?: string; // « jour », « heure »…
  vatRate?: number | null; // taux propre à la ligne ; absent = celui du document ; null = pas de TVA sur cette ligne
  discount?: number; // remise en % sur la ligne
  kind?: LineKind; // débours : hors TVA et hors remise globale
  articleId?: string;
}

export interface Payment {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  txId?: string; // transaction rapprochée
}

/** Un document de vente : facture, acompte, avoir ou devis (même éditeur, même panneau). */
export interface Invoice {
  id: string;
  type?: SalesDocType; // absent = facture
  number?: string; // absent tant que brouillon
  clientId: string;
  date?: string;
  dueDate?: string; // ajout
  amountTTC: number;
  vatRate?: number; // taux par défaut des lignes ; absent = franchise de TVA (HT = TTC)
  paymentTermDays?: number; // délai de paiement : l'échéance se calcule à l'envoi (0 = à réception)
  validityDays?: number; // devis : durée de validité
  note?: string; // mention libre imprimée sous les lignes
  title?: string; // titre affiché sur le document (« Refonte du site »)
  deliveryDate?: string;
  discount?: { kind: "percent" | "amount"; value: number }; // remise globale
  currency?: string; // devise du document (EUR par défaut)
  locale?: "fr" | "en"; // langue du document
  status: InvoiceStatus;
  refusalReason?: string;
  receivingAccountId?: string; // déduit du RIB de la facture
  relatedId?: string; // avoir → facture annulée ; acompte et facture finale → devis
  payments?: Payment[];
  archived?: boolean;
  sentTo?: string[]; // e-mails destinataires au dernier envoi
  reminders?: { at: string; auto: boolean }[]; // relances envoyées
  onlinePayment?: boolean; // lien de paiement par carte dans le document
  recurrenceId?: string; // facture générée par une récurrence
  signedBy?: string; // devis signé en ligne : nom du signataire
  immediateAdvance?: "pending" | "validated" | "paid"; // services à la personne : avance immédiate URSSAF
  lines: InvoiceLine[]; // ajout
  history: { status: InvoiceStatus; at: string; note?: string }[]; // ajout : frise du cycle de vie
}

/** Facture fournisseur reçue par la facturation électronique (plateforme agréée). */
export type ReceivedStatus = "received" | "paid" | "refused" | "disputed" | "undelivered";

export interface ReceivedInvoice {
  id: string;
  type?: "invoice" | "credit";
  supplierId: string;
  number: string;
  date: string;
  dueDate?: string;
  amountHT: number;
  vat: number;
  amountTTC: number;
  status: ReceivedStatus;
  lines: InvoiceLine[];
  txId?: string; // transaction qui la paie (elle en devient le justificatif)
  reason?: string; // motif du refus ou de la contestation
  correction?: "credit" | "corrected_invoice"; // contestation : ce qui est demandé au fournisseur
  history: { status: ReceivedStatus; at: string; note?: string }[];
}

/** Adhésion à la facturation électronique : mandat signé avec Abby (plateforme agréée), inscription à l'annuaire. */
export interface EInvoicing {
  mandate: "none" | "signed";
  directory: "none" | "registered" | "postponed";
  address?: string; // identifiant d'adressage dans l'annuaire
  signer?: string;
  platformDown?: boolean; // démo : plateforme indisponible
}

export interface ContactPerson {
  name: string;
  email?: string;
  role?: string;
  primary?: boolean;
}

export interface Contact {
  id: string;
  name: string;
  kind: "client" | "supplier";
  email?: string;
  type?: "particulier" | "entreprise";
  address?: string; // obligatoire sur une facture
  siret?: string;
  vatNumber?: string;
  iban?: string;
  phone?: string;
  persons?: ContactPerson[]; // entreprise : contacts rattachés
  defaultTermDays?: number; // délai de paiement préféré pour ce client
  archived?: boolean;
  sample?: boolean; // exemple du mode test (« Particulier test »)
  sapImmediate?: boolean; // particulier inscrit à l'avance immédiate URSSAF (services à la personne)
}

export type InboxKind =
  | "invoice_accepted"
  | "invoice_refused"
  | "invoice_paid"
  | "transactions_to_confirm"
  | "receipts_missing"
  | "profile_incomplete"
  | "received_invoice"
  | "einvoicing_setup"
  | "quote_signed"
  | "declaration_ready"
  | "getting_started";

export interface InboxEvent {
  id: string;
  createdAt: string;
  source: "facturation" | "comptes" | "profil" | "declarations";
  kind: InboxKind;
  refId?: string; // facture concernée
  txIds?: string[]; // ajout : lot de transactions concerné (digest, justificatifs)
  read: boolean;
  done: boolean;
}

export type DocumentKind = "livre_recettes" | "livre_achats" | "tva" | "attestation" | "recap_annuel" | "compte_resultat";

export interface GeneratedDocument {
  id: string;
  kind: DocumentKind;
  period: string; // "2026", "T3 2026"
}

/** Profil de l'entreprise : imprimé sur chaque document, exigé pour passer en facturation réelle. */
export type LegalForm = "EI" | "EURL" | "SASU" | "SAS" | "SARL" | "Association";
export interface Company {
  name: string;
  legalForm: LegalForm;
  status: "registered" | "pending"; // pending = en cours d'immatriculation (pas encore de SIRET)
  siret?: string;
  address?: string;
  email?: string;
  phone?: string;
  activity?: string;
  naf?: string;
  rcs?: string; // registre (RCS, RM, RNA…)
  capital?: string; // sociétés
  vatRegime: "franchise" | "reel";
  vatNumber?: string;
  sap?: boolean; // services à la personne (agrément)
}

/** Facture récurrente : un modèle et un rythme ; Abby crée (et envoie) chaque facture à la date prévue. */
export interface Recurrence {
  id: string;
  clientId: string;
  title?: string;
  lines: InvoiceLine[];
  vatRate?: number;
  amountTTC: number;
  frequency: "weekly" | "monthly" | "quarterly" | "yearly";
  nextDate: string;
  endDate?: string;
  autoSend: boolean;
  status: "active" | "paused" | "ended";
  invoiceIds: string[];
  paymentTermDays?: number;
  receivingAccountId?: string;
}

/**
 * Déclarations : URSSAF, TVA, impôt sur le revenu (2042-C-PRO), NOVA (services à la personne). Abby prépare ; celles à
 * faire arrivent dans la Boîte de réception, celles déposées sont rangées dans Documents.
 */
export type DeclarationKind = "urssaf" | "tva" | "ir" | "nova";
export interface Declaration {
  id: string;
  kind: DeclarationKind;
  period: string; // « Octobre 2026 », « T3 2026 », « Revenus 2026 »
  start: string;
  end: string;
  dueDate: string;
  status: "upcoming" | "ready" | "done" | "elsewhere";
  amount?: number; // montant déclaré (cotisations, TVA due ; négatif = crédit de TVA)
  base?: number; // chiffre d'affaires déclaré
  declaredAt?: string;
  paidBy?: "sepa" | "self";
}

export interface TaxProfile {
  regime: "micro" | "reel";
  activity: "bnc" | "bic_services" | "bic_vente";
  urssafPeriod: "mensuelle" | "trimestrielle";
  acre: boolean;
  versementLiberatoire: boolean;
  urssafConnected: boolean;
  sepaMandate: boolean;
  vatPeriod: "mensuelle" | "trimestrielle" | "annuelle";
  vatMethod: "encaissements" | "debits";
  revenueSource: "banque" | "factures"; // d'où vient le chiffre d'affaires déclaré
  customCategories: string[]; // catégories ajoutées au plan comptable
}

export type NumberedType = "invoice" | "quote" | "credit";
export interface BillingSettings {
  numbering: Record<NumberedType, { prefix: string; next: number; resetYearly: boolean }>;
  defaultTermDays: number;
  acceptedMethods: PaymentMethod[];
  mentions: { cgv?: string; mediator?: string; escompte?: string; footer?: string };
  theme: { color: "marine" | "cyan" | "vert" | "orange" | "rouge" | "noir"; style: "classique" | "moderne" | "compact"; logo: boolean; hideWatermark: boolean };
  emails: Record<"invoice" | "quote" | "credit" | "reminder", { subject: string; body: string }>;
  signature?: string;
  reminders: { enabled: boolean; offsets: number[] }; // relances automatiques : jours après l'échéance
  online: { stripe: "none" | "connected"; byDefault: boolean };
  customized?: boolean; // personnalisation proposée une fois, à la première facture (D-2291)
}

/** Plans Abby : compte pro dès Start, compta des comptes bancaires dès Pro, plusieurs banques en Business. */
export type PlanTier = "free" | "start" | "pro" | "business";
export interface Plan {
  tier: PlanTier;
}

export interface Article {
  id: string;
  name: string;
  unitPrice: number; // HT
  unit: string;
  kind?: LineKind;
  reference?: string;
  description?: string;
  vatRate?: number | null;
  purchasePrice?: number; // rentabilité (Business)
  stock?: number; // stock suivi (Business) ; absent = non suivi
  sample?: boolean; // exemple du mode test (« Article test »)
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
  company?: Company;
  settings: BillingSettings;
  accounts: Account[];
  transactions: Transaction[];
  invoices: Invoice[];
  received: ReceivedInvoice[];
  recurrences: Recurrence[];
  memory: Record<string, string>;
  declarations: Declaration[];
  userFolders: { id: string; name: string; createdAt: string }[]; // dossiers créés par l'utilisateur dans Documents
  userFiles: { id: string; name: string; folderId?: string; size: string; uploadedAt: string }[]; // fichiers déposés par l'utilisateur
  pendingReceipts: { id: string; name: string; uploadedAt: string; amount: number; supplier: string }[]; // justificatifs déposés en attente de transaction
  tax: TaxProfile; // préférences apprises : commerçant ou libellé → catégorie choisie par l'utilisateur
  einvoicing: EInvoicing;
  contacts: Contact[];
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
