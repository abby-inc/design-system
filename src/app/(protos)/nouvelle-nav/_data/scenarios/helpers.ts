import type { Account, BillingSettings, Db, ScenarioId, Transaction } from "../types";

/** Réglages de facturation par défaut (ceux d'un nouveau compte). */
export function defaultSettings(): BillingSettings {
  return {
    numbering: {
      invoice: { prefix: "F", next: 1, resetYearly: true },
      quote: { prefix: "D", next: 1, resetYearly: true },
      credit: { prefix: "A", next: 1, resetYearly: true },
    },
    defaultTermDays: 30,
    acceptedMethods: ["transfer", "card"],
    mentions: {
      escompte: "Pas d’escompte pour paiement anticipé.",
    },
    theme: { color: "marine", style: "classique", logo: false, hideWatermark: false },
    emails: {
      invoice: { subject: "Facture {numero} · {entreprise}", body: "Bonjour {client},\n\nVeuillez trouver ci-joint la facture {numero} d’un montant de {montant}, à régler avant le {echeance}.\n\nBien cordialement,\n{signature}" },
      quote: { subject: "Devis {numero} · {entreprise}", body: "Bonjour {client},\n\nVeuillez trouver ci-joint notre devis {numero}. Vous pouvez le signer en ligne.\n\nBien cordialement,\n{signature}" },
      credit: { subject: "Avoir {numero} · {entreprise}", body: "Bonjour {client},\n\nVeuillez trouver ci-joint l’avoir {numero}.\n\nBien cordialement,\n{signature}" },
      reminder: { subject: "Rappel : facture {numero} en attente", body: "Bonjour {client},\n\nSauf erreur de notre part, la facture {numero} de {montant}, échue le {echeance}, reste à régler.\n\nBien cordialement,\n{signature}" },
    },
    signature: "Camille Martin",
    reminders: { enabled: false, offsets: [3, 10, 20] },
    online: { stripe: "none", byDefault: false },
  };
}

/** Date ISO à n jours d'aujourd'hui (négatif = passé), à une heure donnée. */
export function daysFrom(n: number, hour = 10) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

/** Date ISO fixe (année, mois 1-12, jour). */
export function on(y: number, m: number, d: number) {
  return new Date(y, m - 1, d, 10).toISOString();
}

export const MANUAL_ACCOUNT_ID = "acc_manual";

export function manualAccount(): Account {
  return {
    id: MANUAL_ACCOUNT_ID,
    type: "manual",
    name: "Saisie manuelle",
    createdAt: on(2025, 1, 6),
    openingBalance: 0,
  };
}

export function emptyDb(scenario: ScenarioId): Db {
  return {
    scenario,
    plan: { tier: "free" },
    profileComplete: false,
    accounts: [manualAccount()],
    transactions: [],
    invoices: [],
    received: [],
    recurrences: [],
    memory: {},
    declarations: [],
    pendingReceipts: [],
    userFolders: [],
    userFiles: [],
    tax: {
      regime: "micro",
      activity: "bnc",
      urssafPeriod: "mensuelle",
      acre: false,
      versementLiberatoire: false,
      urssafConnected: false,
      sepaMandate: false,
      vatPeriod: "trimestrielle",
      vatMethod: "encaissements",
      revenueSource: "banque",
      customCategories: [],
    },
    settings: defaultSettings(),
    einvoicing: { mandate: "none", directory: "none" },
    contacts: [],
    articles: [],
    inbox: [],
    documents: [],
    seq: 1000,
  };
}

let n = 0;
export function tx(
  accountId: string,
  date: string,
  label: string,
  amount: number,
  extra: Partial<Transaction> = {},
): Transaction {
  n += 1;
  return {
    id: `tx_${accountId.replace("acc_", "")}_${n}`,
    accountId,
    date,
    label,
    amount,
    status: "booked",
    categoryConfirmed: true,
    hasReceipt: true,
    ...extra,
  };
}
