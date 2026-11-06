import type { Account, Db, ScenarioId, Transaction } from "../types";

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
    contacts: [],
    quotes: [],
    creditNotes: [],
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
