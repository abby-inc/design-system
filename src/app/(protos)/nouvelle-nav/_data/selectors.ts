import type { Account, Db, DocumentKind, GeneratedDocument, InboxEvent, Transaction } from "./types";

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

export const isToConfirm = (t: Transaction) => t.status === "booked" && !t.categoryConfirmed && !t.personal;
export const isMissingReceipt = (t: Transaction) => t.status === "booked" && t.amount < 0 && !t.hasReceipt && !t.personal;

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

/** Solde total des seuls comptes réels (jamais le compte manuel, qui n'est pas un vrai solde). */
export function realBalance(db: Db, accounts = activeAccounts(db)) {
  return accounts.filter((a) => a.type !== "manual").reduce((s, a) => s + balance(db, a.id), 0);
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
  // Une ligne de ventilation = une ligne de livre ; les opérations perso n'entrent pas dans la compta.
  const inPeriod = db.transactions
    .filter((t) => t.status === "booked" && t.categoryConfirmed && !t.personal)
    .filter((t) => {
      const d = new Date(t.date);
      return d >= from && d < to;
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((t) =>
      t.splits?.length
        ? t.splits.map((s, i) => ({ ...t, id: `${t.id}`, key: `${t.id}-${i}`, amount: s.amount, category: s.category }))
        : [{ ...t, key: t.id }],
    );
  const recettes = inPeriod.filter((t) => t.amount > 0);
  const achats = inPeriod.filter((t) => t.amount < 0);
  const lines = doc.kind === "livre_recettes" ? recettes : doc.kind === "livre_achats" ? achats : inPeriod;
  const totalRecettes = recettes.reduce((s, t) => s + t.amount, 0);
  const totalAchats = achats.reduce((s, t) => s - t.amount, 0);
  const byCategory = new Map<string, number>();
  inPeriod.forEach((t) => byCategory.set(t.category ?? "Autres", (byCategory.get(t.category ?? "Autres") ?? 0) + t.amount));
  return { lines, totalRecettes, totalAchats, byCategory: [...byCategory.entries()] };
}

/** Libellé normalisé, pour trouver les transactions « similaires » (même marchand). */
const merchant = (label: string) =>
  label
    .toUpperCase()
    .replace(/^(CB|PRLV|VIR)\s+/, "")
    .replace(/[0-9-]+/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .join(" ");

export function similarTransactions(all: Transaction[], t: Transaction) {
  const key = merchant(t.label);
  return all.filter(
    (x) => x.id !== t.id && x.status === "booked" && !x.categoryConfirmed && Math.sign(x.amount) === Math.sign(t.amount) && merchant(x.label) === key,
  );
}

