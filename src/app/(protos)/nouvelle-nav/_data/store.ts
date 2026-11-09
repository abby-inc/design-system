"use client";

import { useSyncExternalStore } from "react";
import {
  ApiError,
  loadSettings,
  request,
  saveSettings,
  type ApiLogEntry,
  type BackendSettings,
} from "../_backend/client";
import type { Article, BillingSettings, Company, Contact, Db, Recurrence, TaxProfile, Invoice, InvoiceLine, PaymentMethod, SalesDocType, PlanTier, ScenarioId, Split } from "./types";

export type InvoiceInput = {
  type?: SalesDocType;
  clientId: string;
  lines: InvoiceLine[];
  vatRate?: number | null;
  paymentTermDays?: number | null;
  validityDays?: number | null;
  dueDate?: string;
  receivingAccountId?: string | null;
  note?: string;
  title?: string;
  deliveryDate?: string | null;
  discount?: Invoice["discount"] | null;
  onlinePayment?: boolean;
  immediateAdvance?: boolean;
  currency?: string | null;
  locale?: "fr" | "en" | null;
};
export type ContactInput = Partial<Omit<Contact, "id" | "kind" | "defaultTermDays">> & { name?: string; kind?: Contact["kind"]; defaultTermDays?: number | null };
export type ArticleInput = Partial<Omit<Article, "id">>;

/*
 * Store unique du proto (équivalent Zustand, sans dépendance) : la seule porte des écrans vers les données.
 * Il garde une copie de la base renvoyée par le backend simulé, et chaque action passe par l'API :
 * appel → rechargement de la base → rendu. Les règles métier vivent côté backend (_backend/server.ts).
 */

export type Toast = { id: number; tone: "success" | "destructive" | "info"; message: string };

export type State = {
  status: "idle" | "loading" | "ready";
  db: Db | null;
  pending: number; // appels en cours
  toasts: Toast[];
  log: ApiLogEntry[];
  settings: BackendSettings;
  demoOpen: boolean;
};

let state: State = {
  status: "idle",
  db: null,
  pending: 0,
  toasts: [],
  log: [],
  settings: { latency: 350, errorRate: 0 },
  demoOpen: false,
};

const listeners = new Set<() => void>();

function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Lit une partie de l'état. Le sélecteur doit renvoyer une valeur existante (pas un nouveau tableau). */
export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  );
}

/** La base, une fois chargée (la coquille n'affiche rien avant). */
export function useDb(): Db {
  return useStore((s) => s.db!) as Db;
}

// --- Appels -------------------------------------------------------------------------------------

let toastId = 0;
/** Après un choix de catégorie : dire ce qu'Abby a retenu et corrigé ailleurs. */
async function withMemory<T extends { similar?: number } | null>(p: Promise<T>) {
  const res = await p;
  if (res?.similar) {
    toast(`Abby s’en souviendra : ${res.similar} transaction${res.similar > 1 ? "s" : ""} semblable${res.similar > 1 ? "s" : ""} mise${res.similar > 1 ? "s" : ""} à jour`, "info");
  }
  return res;
}

export function toast(message: string, tone: Toast["tone"] = "success") {
  const t = { id: ++toastId, tone, message };
  set((s) => ({ toasts: [...s.toasts, t] }));
  setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== t.id) })), 4000);
}

function api<T>(method: "GET" | "POST" | "PATCH" | "DELETE", path: string, body?: Record<string, unknown>) {
  set((s) => ({ pending: s.pending + 1 }));
  return request<T>(method, path, body, state.settings, (entry) =>
    set((s) => ({ log: [entry, ...s.log].slice(0, 40) })),
  ).finally(() => set((s) => ({ pending: s.pending - 1 })));
}

async function refresh() {
  const db = await api<Db>("GET", "/bootstrap");
  set({ db, status: "ready" });
}

/** Écriture : appel, puis rechargement. Renvoie la réponse, ou null en cas d'erreur (toast affiché). */
async function mutate<T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: Record<string, unknown>,
  success?: string,
): Promise<T | null> {
  try {
    const res = await api<T>(method, path, body);
    await refresh();
    if (success) toast(success);
    return res;
  } catch (e) {
    const message = e instanceof ApiError ? e.message : "Erreur inattendue";
    toast(message, "destructive");
    return null;
  }
}

/**
 * Écriture sans toast automatique : renvoie la réponse ou lève l'ApiError (code, erreurs par champ), pour les
 * formulaires qui affichent l'erreur sous un champ (bénéficiaire, VoP, activation de carte).
 */
async function call<T>(method: "POST" | "PATCH" | "DELETE", path: string, body?: Record<string, unknown>): Promise<T> {
  const res = await api<T>(method, path, body);
  await refresh();
  return res;
}

// --- Actions ------------------------------------------------------------------------------------

export const actions = {
  async boot() {
    if (state.status !== "idle") return;
    set({ status: "loading", settings: loadSettings() });
    await refresh();
  },

  // Comptes
  enableManualAccount: () => mutate<{ id: string }>("POST", "/accounts", { type: "manual" }),
  /** Enregistre la compta d'une transaction : ventilation (1 ligne ou plus), tiers, perso, justificatif. */
  saveTransaction: (
    txId: string,
    patch: {
      splits?: Split[];
      counterparty?: string;
      paymentMethod?: PaymentMethod;
      label?: string;
    },
    success = "Transaction confirmée",
  ) => withMemory(mutate<{ similar?: number }>("PATCH", `/transactions/${txId}`, patch, success)),
  renameAccount: (accountId: string, name: string) => mutate("PATCH", `/accounts/${accountId}`, { name }, "Compte renommé"),
  removeReceipt: (txId: string) => mutate("PATCH", `/transactions/${txId}`, { hasReceipt: false }, "Justificatif retiré"),
  deleteTransaction: (txId: string) => mutate("DELETE", `/transactions/${txId}`, undefined, "Transaction supprimée"),
  disconnectBank: (accountId: string) => mutate("DELETE", `/accounts/${accountId}`, undefined, "Banque déconnectée"),
  openProAccount: () => mutate<{ id: string }>("POST", "/accounts", { type: "pro" }, "Votre compte pro est ouvert"),
  connectBank: (bank: string) =>
    mutate<{ id: string }>("POST", "/accounts", { type: "bridge", bank }, `${bank} est connectée`),
  addManualTransaction: (
    accountId: string,
    input: { direction: "in" | "out"; amount: number; date: string; label: string; category?: string; hasReceipt: boolean },
  ) => mutate("POST", `/accounts/${accountId}/transactions`, input, "Transaction ajoutée"),
  setCategory: (txId: string, category: string) =>
    withMemory(mutate<{ similar?: number }>("PATCH", `/transactions/${txId}`, { category }, "Catégorie confirmée")),
  /** Dépôt d'un justificatif : Abby le lit et préremplit fournisseur et ventilation quand elle le peut. */
  attachReceipt: async (txId: string) => {
    const res = await mutate<{ prefilled: boolean }>("PATCH", `/transactions/${txId}`, { hasReceipt: true });
    if (res) toast(res.prefilled ? "Justificatif lu : Abby a prérempli la transaction" : "Justificatif déposé");
    return res;
  },
  confirmTransactions: (items: { id: string; category?: string }[]) =>
    mutate<{ confirmed: number }>(
      "POST",
      "/transactions/confirm",
      { items },
      items.length > 1 ? `${items.length} catégories validées` : "Catégorie validée",
    ),

  // Compte pro : RIB, virements, cartes (jalons RIB Management, Wires, Cards)
  banking: {
    useProRibForBilling: () => mutate("POST", "/banking/rib/default-billing", {}, "Votre RIB a été ajouté"),
    dismissRibBanner: () => mutate("POST", "/banking/rib/dismiss", {}),
    createBeneficiary: (input: { name: string; iban: string; force?: boolean; verifyOnly?: boolean }) => call<{ id: string }>("POST", "/banking/beneficiaries", input),
    createWire: (input: Record<string, unknown>) => call<{ id: string; type: string }>("POST", "/banking/wires", input),
    cancelWire: (id: string, recurrent: boolean) =>
      mutate("POST", `/banking/wires/${id}/cancel`, {}, recurrent ? "Le virement récurrent a été annulé" : "Le virement programmé a été annulé"),
    registerInterest: (kind: "international" | "grouped") => mutate("POST", "/banking/wires/interest", { kind }),
    orderCard: (input: { plan: string; withPhysical: boolean; address?: string; choosePin?: boolean }) =>
      mutate(
        "POST",
        "/banking/cards/order",
        input,
        input.withPhysical ? "Votre carte virtuelle a été créée et votre carte physique a été commandée" : "Votre carte a été créée",
      ),
    orderPhysical: (input: { address: string; choosePin: boolean }) => mutate("POST", "/banking/cards/physical", input, "Votre carte a été commandée"),
    activateCard: (cardId: string, identifier: string) => call("POST", `/banking/cards/${cardId}/activate`, { identifier }),
    updateLimit: (input: Record<string, unknown>, plural: boolean) =>
      mutate("PATCH", "/banking/cards/limit", input, plural ? "La limite de dépenses des cartes a été mise à jour" : "La limite de dépenses de la carte a été mise à jour"),
    updateSettings: (input: Record<string, unknown>, plural: boolean) =>
      mutate("PATCH", "/banking/cards/settings", input, plural ? "Les paramètres des cartes ont été mis à jour" : "Les paramètres de la carte ont été mis à jour"),
    blockCard: (cardId: string) => mutate("POST", `/banking/cards/${cardId}/block`, {}, "La carte est désormais bloquée"),
    unblockCard: (cardId: string) => mutate("POST", `/banking/cards/${cardId}/unblock`, {}, "La carte est désormais active"),
    opposeCard: (cardId: string, physical: boolean) =>
      mutate<{ contract: string }>(
        "POST",
        `/banking/cards/${cardId}/oppose`,
        {},
        physical ? "Opposition réalisée sur votre carte physique, vous pouvez en commander une nouvelle" : undefined,
      ),
    terminateContract: () => mutate("POST", "/banking/cards/terminate", {}, "Votre contrat a été résilié"),
    // Démo : événements Swan
    cardEvent: (event: string, message: string) => mutate("POST", `/webhooks/swan/cards/${event}`, {}, message),
    settleWires: (reject: boolean) => mutate<{ settled: number }>("POST", "/webhooks/swan/wires/settle", { reject }, reject ? "Virements en cours rejetés" : "Virements en cours envoyés"),
  },

  // Facturation
  // Le brouillon s'enregistre tout seul pendant la saisie : pas de toast à chaque fois (silent).
  createInvoice: (input: InvoiceInput, { silent = false } = {}) =>
    mutate<{ id: string }>("POST", "/invoices", input, silent ? undefined : "Brouillon enregistré"),
  updateInvoice: (id: string, input: InvoiceInput, { silent = false } = {}) =>
    mutate<{ id: string }>("PATCH", `/invoices/${id}`, input, silent ? undefined : "Brouillon enregistré"),
  sendInvoice: (id: string, success = "Facture envoyée", to?: string[]) =>
    mutate<{ id: string; number: string }>("POST", `/invoices/${id}/send`, { to }, success),
  resendInvoice: (id: string, to: string[]) => mutate("POST", `/invoices/${id}/resend`, { to }, "E-mail envoyé"),
  deleteInvoice: (id: string) => mutate("DELETE", `/invoices/${id}`, undefined, "Brouillon supprimé"),
  duplicateInvoice: (id: string) => mutate<{ id: string }>("POST", `/invoices/${id}/duplicate`, {}, "Copie créée en brouillon"),
  archiveInvoice: (id: string, archived: boolean) =>
    mutate("POST", `/invoices/${id}/archive`, { archived }, archived ? "Document archivé" : "Document désarchivé"),
  creditInvoice: (id: string, mode: "full" | "partial") => mutate<{ id: string }>("POST", `/invoices/${id}/credit`, { mode }),
  addPayment: (id: string, input: { amount: number; date: string; method: PaymentMethod; txId?: string }) =>
    mutate("POST", `/invoices/${id}/payments`, input, "Paiement enregistré"),
  clearPayments: (id: string) => mutate("DELETE", `/invoices/${id}/payments`, undefined, "Facture marquée non payée"),
  setQuoteStatus: (id: string, status: "signed" | "declined") =>
    mutate("POST", `/quotes/${id}/status`, { status }, status === "signed" ? "Devis marqué signé" : "Devis marqué refusé"),
  quoteDeposit: (id: string, input: { percent?: number; amount?: number }) => mutate<{ id: string }>("POST", `/quotes/${id}/deposit`, input),
  quoteInvoice: (id: string) => mutate<{ id: string }>("POST", `/quotes/${id}/invoice`, {}),
  createClient: (input: ContactInput) => mutate<Contact>("POST", "/contacts", input, input.kind === "supplier" ? "Fournisseur ajouté" : "Client ajouté"),
  updateContact: (id: string, patch: ContactInput, success = "Client mis à jour") => mutate<Contact>("PATCH", `/contacts/${id}`, patch, success),
  deleteContact: (id: string) => mutate("DELETE", `/contacts/${id}`, undefined, "Client supprimé"),
  importContacts: (rows: ContactInput[]) => mutate<{ created: number }>("POST", "/contacts/import", { rows }, `${rows.length} clients importés`),
  updateCompany: (patch: Partial<Company>, success = "Profil enregistré") => mutate<Company>("PATCH", "/company", patch, success),
  updateSettings: (patch: Partial<BillingSettings>, success: string | undefined = "Réglages enregistrés") => mutate<BillingSettings>("PATCH", "/settings", patch, success),
  setBillingMode: (mode: "test" | "real", numbering?: BillingSettings["numbering"]) =>
    mutate("POST", "/billing/mode", { mode, numbering }, mode === "real" ? undefined : undefined),
  remindInvoice: (id: string, to: string[]) => mutate("POST", `/invoices/${id}/remind`, { to }, "Relance envoyée"),
  createRecurrence: (input: { invoiceId: string; frequency: Recurrence["frequency"]; nextDate: string; endDate?: string; autoSend: boolean }) =>
    mutate<Recurrence>("POST", "/recurrences", input, "Facture rendue récurrente"),
  updateRecurrence: (id: string, patch: Partial<Pick<Recurrence, "status" | "autoSend" | "frequency">>) =>
    mutate("PATCH", `/recurrences/${id}`, patch, "Récurrence mise à jour"),
  runRecurring: () => mutate<{ created: number }>("POST", "/jobs/recurring", {}, "Factures récurrentes du jour créées"),
  runReminders: () => mutate<{ sent: number }>("POST", "/jobs/reminders", {}, "Relances du jour envoyées"),
  connectStripe: (disconnect = false) => mutate("POST", "/stripe/connect", { disconnect }, disconnect ? "Stripe déconnecté" : "Stripe connecté"),
  portalPay: (id: string) => mutate("POST", `/portal/${id}/pay`, {}, "Paiement accepté"),
  portalSign: (id: string, name: string) => mutate("POST", `/portal/${id}/sign`, { name }, "Devis signé"),
  sapValidate: (id: string) => mutate("POST", `/invoices/${id}/sap-validate`, {}, "Avance immédiate validée, l’URSSAF a payé"),
  createFolder: (name: string) => mutate<{ id: string }>("POST", "/folders", { name }, "Dossier créé"),
  deleteFolder: (id: string) => mutate("DELETE", `/folders/${id}`, undefined, "Dossier supprimé"),
  uploadFiles: (folderId?: string) => mutate<{ created: number }>("POST", "/files", { folderId }, "Fichiers ajoutés"),
  moveFile: (id: string, folderId?: string) => mutate("PATCH", `/files/${id}`, { folderId: folderId ?? null }, "Fichier déplacé"),
  deleteFile: (id: string) => mutate("DELETE", `/files/${id}`, undefined, "Fichier supprimé"),
  uploadReceipts: () => mutate<{ matched: number; pending: number }>("POST", "/receipts/bulk", {}),
  attachPendingReceipt: (id: string, txId: string) => mutate("POST", `/receipts/${id}/attach`, { txId }, "Justificatif associé"),
  deletePendingReceipt: (id: string) => mutate("DELETE", `/receipts/${id}`, undefined, "Justificatif supprimé"),
  updateTax: (patch: Partial<TaxProfile>, success = "Réglages enregistrés") => mutate<TaxProfile>("PATCH", "/tax", patch, success),
  submitDeclaration: (id: string, input: { amount: number; base?: number; pay: "sepa" | "self" }) =>
    mutate("POST", `/declarations/${id}/submit`, input, input.pay === "sepa" ? "Déclaration envoyée, prélèvement programmé" : "Déclaration envoyée"),
  declaredElsewhere: (id: string) => mutate("POST", `/declarations/${id}/elsewhere`, {}, "Déclaration marquée faite ailleurs"),
  prepareDeclaration: () => mutate("POST", "/jobs/declarations", {}, "Déclaration prête"),
  signMandate: (signer: string) => mutate("POST", "/einvoicing/mandate", { signer }, "Mandat signé"),
  setDirectory: (choice: "register" | "postpone") =>
    mutate("POST", "/einvoicing/directory", { choice }, choice === "register" ? "Inscription à l’annuaire confirmée" : "Inscription reportée"),
  refuseReceived: (id: string, reason: string, comment?: string) => mutate("POST", `/received/${id}/refuse`, { reason, comment }, "Facture refusée"),
  disputeReceived: (id: string, reason: string, correction: "credit" | "corrected_invoice", comment?: string) =>
    mutate("POST", `/received/${id}/dispute`, { reason, correction, comment }, "Contestation envoyée au fournisseur"),
  markReceivedPaid: (id: string, txId?: string) => mutate("POST", `/received/${id}/paid`, { txId }, "Facture marquée payée"),
  receiveInvoice: (match: boolean) => mutate("POST", "/webhooks/einvoicing/receive", { match }, "Facture fournisseur reçue"),
  setPlatformDown: (down: boolean) => mutate("POST", "/demo/platform", { down }),
  createArticle: (input: ArticleInput) => mutate<Article>("POST", "/articles", input, "Article créé"),
  updateArticle: (id: string, input: ArticleInput) => mutate<Article>("PATCH", `/articles/${id}`, input, "Article mis à jour"),
  deleteArticle: (id: string) => mutate("DELETE", `/articles/${id}`, undefined, "Article supprimé"),
  correctInvoice: (id: string) => mutate("POST", `/invoices/${id}/correct`, {}, "Facture repassée en brouillon"),

  // Boîte de réception
  markRead: (id: string) => mutate("PATCH", `/inbox/${id}`, { read: true }),
  markDone: (id: string) => mutate("PATCH", `/inbox/${id}`, { done: true, read: true }),
  completeProfile: () => mutate("POST", "/profile/complete", {}),

  // Démo (événements extérieurs)
  loadScenario: (id: ScenarioId) => mutate("POST", "/demo/scenario", { id }, "Scénario chargé"),
  setPlan: (tier: PlanTier) => mutate("PATCH", "/plan", { tier }, `Plan ${tier[0].toUpperCase()}${tier.slice(1)} activé`),
  invoiceEvent: (id: string, event: "accepted" | "refused" | "payment_pending" | "paid", reason?: string) =>
    mutate("POST", `/webhooks/einvoicing/${id}/${event}`, { reason }, "Événement reçu"),
  bankSync: (accountId: string, count: number) =>
    mutate<{ created: number }>("POST", `/webhooks/bank/${accountId}/sync`, { count }, `${count} nouvelles transactions`),
  weeklyDigest: () => mutate("POST", "/jobs/weekly-digest", {}, "Digest généré"),

  // Réglages du backend simulé
  setSettings(patch: Partial<BackendSettings>) {
    const settings = { ...state.settings, ...patch };
    saveSettings(settings);
    set({ settings });
  },
  toggleDemo: (open?: boolean) => set((s) => ({ demoOpen: open ?? !s.demoOpen })),
  clearLog: () => set({ log: [] }),
};
