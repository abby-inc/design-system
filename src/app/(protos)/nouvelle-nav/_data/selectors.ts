import { isPersoCategory, OUT_OF_BOOKS } from "./categories";
import type { Account, Db, DocumentKind, GeneratedDocument, InboxEvent, Transaction, Invoice, InvoiceLine, InvoiceStatus } from "./types";

// Lectures calculées à partir de la base (aucune écriture ici).

export function balance(db: Db, accountId: string) {
  const a = db.accounts.find((x) => x.id === accountId);
  return db.transactions
    .filter((t) => t.accountId === accountId && t.status === "booked")
    .reduce((s, t) => s + t.amount, a?.openingBalance ?? 0);
}

export function accountTransactions(db: Db, accountId: string) {
  const list = db.transactions.filter((t) => t.accountId === accountId);
  const upcoming = list.filter((t) => t.status === "upcoming").sort((a, b) => a.date.localeCompare(b.date));
  const booked = list.filter((t) => t.status === "booked").sort((a, b) => b.date.localeCompare(a.date));
  return { upcoming, booked };
}

export const isToConfirm = (t: Transaction) => t.status === "booked" && !t.categoryConfirmed;
/** Entièrement perso : toutes ses lignes sont dans la famille Personnelles. */
export const isPersonal = (t: Transaction) =>
  t.categoryConfirmed && splitsOf(t).length > 0 && splitsOf(t).every((s) => isPersoCategory(s.category));
export const isMissingReceipt = (t: Transaction) => t.status === "booked" && t.amount < 0 && !t.hasReceipt && !isPersonal(t);

/**
 * Comptes « actifs » : ceux qui servent. Le compte manuel existe toujours, mais ne compte que s'il a été activé ou
 * qu'il porte des transactions. Avec un seul compte actif, pas de sélecteur ni de vue agrégée.
 */
export function activeAccounts(db: Db): Account[] {
  const order = { pro: 0, bridge: 1, manual: 2 };
  return db.accounts
    .filter((a) => a.type !== "manual" || a.enabled || db.transactions.some((t) => t.accountId === a.id))
    .sort((a, b) => order[a.type] - order[b.type]);
}

/** Solde de la vue « Tous les comptes » : la somme des soldes de tous les comptes actifs, saisie manuelle comprise. */
export function totalBalance(db: Db, accounts = activeAccounts(db)) {
  return accounts.reduce((s, a) => s + balance(db, a.id), 0);
}

/** Ventilation d'une transaction, toujours sous forme de lignes (une seule si non ventilée). */
export function splitsOf(t: Transaction) {
  if (t.splits?.length) return t.splits;
  return t.category ? [{ category: t.category, amount: t.amount, vatRate: t.vatRate }] : [];
}

export function unreadCount(db: Db) {
  return db.inbox.filter((e) => !e.read).length;
}

export function todoEvents(db: Db) {
  return db.inbox.filter((e) => !e.done);
}

export function contactName(db: Db, id?: string) {
  return db.contacts.find((c) => c.id === id)?.name ?? "—";
}

export function accountName(db: Db, id?: string) {
  return db.accounts.find((a) => a.id === id)?.name ?? "Saisie manuelle";
}

export const SOURCE_LABEL: Record<InboxEvent["source"], string> = {
  facturation: "Facturation",
  comptes: "Comptes",
  profil: "Profil",
};

export const DOCUMENT_LABEL: Record<DocumentKind, string> = {
  livre_recettes: "Livre des recettes",
  livre_achats: "Livre des achats",
  tva: "Déclaration de TVA",
  attestation: "Attestation de chiffre d’affaires",
  recap_annuel: "Récapitulatif annuel",
};

/** Bornes d'une période « 2026 » ou « T3 2026 ». */
export function periodRange(period: string): [Date, Date] {
  const q = /^T(\d) (\d{4})$/.exec(period);
  if (q) {
    const y = Number(q[2]);
    const start = (Number(q[1]) - 1) * 3;
    return [new Date(y, start, 1), new Date(y, start + 3, 1)];
  }
  const y = Number(period);
  return [new Date(y, 0, 1), new Date(y + 1, 0, 1)];
}

export function documentYear(doc: GeneratedDocument) {
  return doc.period.slice(-4);
}

/**
 * Règle 7 : les livres = transactions comptabilisées et catégorie confirmée, sur la période.
 * Entrées → recettes, sorties → achats. Jamais saisis.
 */
export function documentLines(db: Db, doc: GeneratedDocument) {
  const [from, to] = periodRange(doc.period);
  // Une ligne de ventilation = une ligne de livre ; les catégories perso et les mouvements hors livres n'y entrent pas.
  const inPeriod = db.transactions
    .filter((t) => t.status === "booked" && t.categoryConfirmed)
    .filter((t) => {
      const d = new Date(t.date);
      return d >= from && d < to;
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((t) =>
      t.splits?.length
        ? t.splits.map((s, i) => ({ ...t, id: `${t.id}`, key: `${t.id}-${i}`, amount: s.amount, category: s.category }))
        : [{ ...t, key: t.id }],
    )
    .filter((l) => !isPersoCategory(l.category) && !OUT_OF_BOOKS.includes(l.category ?? ""));
  const recettes = inPeriod.filter((t) => t.amount > 0);
  const achats = inPeriod.filter((t) => t.amount < 0);
  const lines = doc.kind === "livre_recettes" ? recettes : doc.kind === "livre_achats" ? achats : inPeriod;
  const totalRecettes = recettes.reduce((s, t) => s + t.amount, 0);
  const totalAchats = achats.reduce((s, t) => s - t.amount, 0);
  const byCategory = new Map<string, number>();
  inPeriod.forEach((t) => byCategory.set(t.category ?? "Autres", (byCategory.get(t.category ?? "Autres") ?? 0) + t.amount));
  return { lines, totalRecettes, totalAchats, byCategory: [...byCategory.entries()] };
}

// ——— Facturation ———

const OPEN_STATUSES: InvoiceStatus[] = ["sent", "accepted", "payment_pending"];

/** Facture envoyée, pas encore payée : l'argent est attendu. */
export function isOpen(inv: Invoice) {
  return OPEN_STATUSES.includes(inv.status);
}

/** Jours de retard (échéance dépassée, pas payée), 0 sinon. */
export function daysOverdue(inv: Invoice, now = new Date()) {
  if (!isOpen(inv) || !inv.dueDate) return 0;
  const due = new Date(inv.dueDate);
  due.setHours(23, 59, 59, 999);
  const ms = now.getTime() - due.getTime();
  return ms > 0 ? Math.ceil(ms / 86_400_000) : 0;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** Totaux d'une facture à partir de ses lignes (prix HT) et de son taux de TVA (absent = TVA non applicable). */
export function invoiceTotals(lines: InvoiceLine[], vatRate?: number) {
  const ht = cents(lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0));
  const vat = vatRate ? cents((ht * vatRate) / 100) : 0;
  return { ht, vat, ttc: cents(ht + vat) };
}

export function amountHT(inv: Invoice) {
  return invoiceTotals(inv.lines, inv.vatRate).ht;
}

/** Taux proposé pour une nouvelle facture : celui de la dernière facture, sinon TVA non applicable. */
export function defaultVatRate(db: Db) {
  const last = [...db.invoices].sort((a, b) => (b.history[0]?.at ?? "").localeCompare(a.history[0]?.at ?? ""))[0];
  return last?.vatRate;
}

/** Les quatre groupes des cartes résumé de la liste des factures. */
export type InvoiceBucket = "open" | "overdue" | "paid" | "draft";

export function inBucket(inv: Invoice, bucket: InvoiceBucket, now = new Date()) {
  switch (bucket) {
    case "open":
      return isOpen(inv) && daysOverdue(inv, now) === 0;
    case "overdue":
      return daysOverdue(inv, now) > 0;
    case "paid": {
      // Payées sur les 30 derniers jours (date du passage à « Payée »).
      const paidAt = [...inv.history].reverse().find((h) => h.status === "paid")?.at;
      if (inv.status !== "paid" || !paidAt) return false;
      return now.getTime() - new Date(paidAt).getTime() <= 30 * 86_400_000;
    }
    case "draft":
      return inv.status === "draft";
  }
}
