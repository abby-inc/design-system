import type { Db, DocumentKind, GeneratedDocument, InboxEvent, Transaction } from "./types";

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
  const inPeriod = db.transactions
    .filter((t) => t.status === "booked" && t.categoryConfirmed)
    .filter((t) => {
      const d = new Date(t.date);
      return d >= from && d < to;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
  const recettes = inPeriod.filter((t) => t.amount > 0);
  const achats = inPeriod.filter((t) => t.amount < 0);
  const lines = doc.kind === "livre_recettes" ? recettes : doc.kind === "livre_achats" ? achats : inPeriod;
  const totalRecettes = recettes.reduce((s, t) => s + t.amount, 0);
  const totalAchats = achats.reduce((s, t) => s - t.amount, 0);
  const byCategory = new Map<string, number>();
  inPeriod.forEach((t) => byCategory.set(t.category ?? "Autres", (byCategory.get(t.category ?? "Autres") ?? 0) + t.amount));
  return { lines, totalRecettes, totalAchats, byCategory: [...byCategory.entries()] };
}
