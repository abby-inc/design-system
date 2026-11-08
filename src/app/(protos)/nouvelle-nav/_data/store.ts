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
import type { Contact, Db, InvoiceLine, PaymentMethod, PlanTier, ScenarioId, Split } from "./types";

export type InvoiceInput = {
  clientId: string;
  lines: InvoiceLine[];
  vatRate?: number | null;
  paymentTermDays?: number | null;
  dueDate?: string;
  receivingAccountId?: string | null;
  note?: string;
};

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
  ) => mutate("PATCH", `/transactions/${txId}`, patch, success),
  renameAccount: (accountId: string, name: string) => mutate("PATCH", `/accounts/${accountId}`, { name }, "Compte renommé"),
  removeReceipt: (txId: string) => mutate("PATCH", `/transactions/${txId}`, { hasReceipt: false }, "Justificatif retiré"),
  deleteTransaction: (txId: string) => mutate("DELETE", `/transactions/${txId}`, undefined, "Transaction supprimée"),
  disconnectBank: (accountId: string) => mutate("DELETE", `/accounts/${accountId}`, undefined, "Banque déconnectée"),
  openProAccount: () => mutate<{ id: string }>("POST", "/accounts", { type: "pro" }, "Ton compte pro est ouvert"),
  connectBank: (bank: string) =>
    mutate<{ id: string }>("POST", "/accounts", { type: "bridge", bank }, `${bank} est connectée`),
  addManualTransaction: (
    accountId: string,
    input: { direction: "in" | "out"; amount: number; date: string; label: string; category?: string; hasReceipt: boolean },
  ) => mutate("POST", `/accounts/${accountId}/transactions`, input, "Transaction ajoutée"),
  setCategory: (txId: string, category: string) =>
    mutate("PATCH", `/transactions/${txId}`, { category }, "Catégorie confirmée"),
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

  // Facturation
  // Le brouillon s'enregistre tout seul pendant la saisie : pas de toast à chaque fois (silent).
  createInvoice: (input: InvoiceInput, { silent = false } = {}) =>
    mutate<{ id: string }>("POST", "/invoices", input, silent ? undefined : "Brouillon enregistré"),
  updateInvoice: (id: string, input: InvoiceInput, { silent = false } = {}) =>
    mutate<{ id: string }>("PATCH", `/invoices/${id}`, input, silent ? undefined : "Brouillon enregistré"),
  sendInvoice: (id: string, success = "Facture envoyée") => mutate<{ id: string; number: string }>("POST", `/invoices/${id}/send`, {}, success),
  createClient: (input: { name: string; type: "particulier" | "entreprise"; email?: string; address?: string }) =>
    mutate<Contact>("POST", "/contacts", input, "Client ajouté"),
  updateContact: (id: string, patch: { email?: string; address?: string }) => mutate<Contact>("PATCH", `/contacts/${id}`, patch, "Client mis à jour"),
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
