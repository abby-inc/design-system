import { isPersoCategory, OUT_OF_BOOKS } from "./categories";
import type { Account, Db, DocumentKind, GeneratedDocument, InboxEvent, Transaction, Invoice, InvoiceLine, InvoiceStatus, SalesDocType, Company, NumberedType, TaxProfile } from "./types";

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
  declarations: "Déclarations",
};

export const DOCUMENT_LABEL: Record<DocumentKind, string> = {
  livre_recettes: "Livre des recettes",
  livre_achats: "Livre des achats",
  tva: "Déclaration de TVA",
  attestation: "Attestation de chiffre d’affaires",
  recap_annuel: "Récapitulatif annuel",
  compte_resultat: "Compte de résultat",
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
  return isBillable(inv) && OPEN_STATUSES.includes(inv.status);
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

/**
 * Totaux d'un document. Chaque ligne a son taux de TVA (sinon celui du document), sa remise en %, et peut être un
 * débours (hors TVA, hors remise globale). La remise globale s'applique au HT avant TVA, au prorata des taux.
 */
export function invoiceTotals(
  lines: InvoiceLine[],
  vatRate?: number,
  discount?: { kind: "percent" | "amount"; value: number },
) {
  const lineHt = (l: InvoiceLine) => cents(l.quantity * l.unitPrice * (1 - (l.discount ?? 0) / 100));
  const taxable = lines.filter((l) => l.kind !== "disbursement");
  const disbursements = cents(lines.filter((l) => l.kind === "disbursement").reduce((s, l) => s + lineHt(l), 0));
  const grossHt = cents(taxable.reduce((s, l) => s + lineHt(l), 0));
  const discountAmount = !discount?.value
    ? 0
    : cents(Math.min(grossHt, discount.kind === "percent" ? (grossHt * discount.value) / 100 : discount.value));
  const ratio = grossHt ? (grossHt - discountAmount) / grossHt : 1;
  const byRate = new Map<number, number>();
  taxable.forEach((l) => {
    const rate = l.vatRate === null ? 0 : (l.vatRate ?? vatRate ?? 0);
    byRate.set(rate, (byRate.get(rate) ?? 0) + lineHt(l) * ratio);
  });
  const vatByRate = [...byRate.entries()]
    .filter(([rate]) => rate > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([rate, base]) => ({ rate, base: cents(base), amount: cents((base * rate) / 100) }));
  const vat = cents(vatByRate.reduce((s, v) => s + v.amount, 0));
  const ht = cents(grossHt - discountAmount + disbursements);
  return { grossHt, discountAmount, disbursements, ht, vat, vatByRate, ttc: cents(ht + vat), lineHt };
}

export const docTotals = (d: Invoice) => invoiceTotals(d.lines, d.vatRate, d.discount);

export const docType = (d: Invoice) => d.type ?? "invoice";
/** Facture ou acompte : ce qui se paie. */
export const isBillable = (d: Invoice) => docType(d) === "invoice" || docType(d) === "deposit";

export function paidAmount(d: Invoice) {
  return cents((d.payments ?? []).reduce((s, p) => s + p.amount, 0));
}
export function remainingDue(d: Invoice) {
  return Math.max(0, cents(d.amountTTC - paidAmount(d)));
}

export const DOC_LABEL: Record<SalesDocType, string> = {
  invoice: "Facture",
  deposit: "Facture d’acompte",
  credit: "Avoir",
  quote: "Devis",
};

/** Ce qui a déjà été facturé sur un devis (acomptes et factures finales finalisées). */
export function invoicedOnQuote(db: Db, quoteId: string) {
  return db.invoices.filter((d) => d.relatedId === quoteId && isBillable(d) && d.status !== "draft" && d.status !== "cancelled");
}

/** Devis : expiré si envoyé et la date de validité est passée. */
export function quoteExpired(d: Invoice, now = new Date()) {
  if (docType(d) !== "quote" || d.status !== "sent" || !d.date || !d.validityDays) return false;
  return now.getTime() > new Date(d.date).getTime() + d.validityDays * 86_400_000;
}

export function amountHT(inv: Invoice) {
  return docTotals(inv).ht;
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
      if (!isBillable(inv) || inv.status !== "paid" || !paidAt) return false;
      return now.getTime() - new Date(paidAt).getTime() <= 30 * 86_400_000;
    }
    case "draft":
      return isBillable(inv) && inv.status === "draft";
  }
}

// ——— Profil et facturation réelle ———

/** Ce qui manque au profil pour passer en facturation réelle (D-2443). */
export function missingForRealBilling(c?: Company): string[] {
  if (!c) return ["Raison sociale ou nom", "Adresse", "SIRET"];
  const out: string[] = [];
  if (!c.name?.trim()) out.push("Raison sociale ou nom");
  if (!c.address?.trim()) out.push("Adresse");
  if (c.status === "registered" && !c.siret?.trim()) out.push("SIRET");
  if (c.status === "pending") out.push("SIRET (dès réception de votre Kbis)");
  if (c.vatRegime === "reel" && !c.vatNumber?.trim()) out.push("Numéro de TVA intracommunautaire");
  if (["SASU", "SAS", "SARL", "EURL"].includes(c.legalForm) && !c.capital?.trim()) out.push("Capital social");
  return out;
}

/** Numéro du prochain document d'un type (préfixe, année, compteur), tel qu'il sera attribué. */
export function nextNumber(db: Db, type: NumberedType, year = new Date().getFullYear()) {
  const n = db.settings.numbering[type];
  return `${n.prefix}-${year}-${String(n.next).padStart(3, "0")}`;
}

// ——— Déclarations ———

const SALES = ["Prestations de services (BNC)", "Vente de marchandises (BIC)", "Vente de produits fabriqués (BIC)", "Prestations de services artisanales ou commerciales (BIC)"];

/** Taux de cotisations micro-entrepreneur 2026 (hors ACRE), et du versement libératoire. */
export const URSSAF_RATES: Record<TaxProfile["activity"], { rate: number; vl: number; label: string }> = {
  bnc: { rate: 0.246, vl: 0.022, label: "Prestations de services (BNC)" },
  bic_services: { rate: 0.212, vl: 0.017, label: "Prestations de services (BIC)" },
  bic_vente: { rate: 0.123, vl: 0.01, label: "Vente de marchandises (BIC)" },
};

const inRange = (iso: string, start: string, end: string) => iso >= start && iso.slice(0, 10) <= end.slice(0, 10);

/** Chiffre d'affaires encaissé sur la période, par catégorie de vente, à partir des transactions confirmées. */
export function revenueFor(db: Db, start: string, end: string) {
  const tx = db.transactions.filter((t) => t.status === "booked" && t.amount > 0 && t.category && SALES.includes(t.category) && inRange(t.date, start, end));
  const total = Math.round(tx.reduce((s, t) => s + t.amount, 0) * 100) / 100;
  return { tx, total };
}

export function urssafEstimate(db: Db, base: number) {
  const r = URSSAF_RATES[db.tax.activity];
  const rate = r.rate * (db.tax.acre ? 0.5 : 1) + (db.tax.versementLiberatoire ? r.vl : 0);
  return { rate, amount: Math.round(base * rate) };
}

/** TVA de la période : collectée sur les factures encaissées, déductible sur les dépenses avec TVA. */
export function vatFor(db: Db, start: string, end: string) {
  const collected = db.invoices
    .filter((i) => isBillable(i) && i.vatRate && (i.payments ?? []).some((p) => inRange(p.date, start, end)))
    .reduce((s, i) => s + docTotals(i).vat, 0);
  const deductibleTx = db.transactions.filter((t) => t.status === "booked" && t.amount < 0 && t.vatRate && inRange(t.date, start, end));
  const deductible = deductibleTx.reduce((s, t) => s + (Math.abs(t.amount) * t.vatRate!) / (100 + t.vatRate!), 0);
  const r = (n: number) => Math.round(n);
  return { collected: r(collected), deductible: r(deductible), due: r(collected - deductible), deductibleTx };
}

// ——— Premiers pas ———

/** Les étapes de démarrage, cochées d'après ce qui est réellement fait (rien à cocher à la main). */
export function gettingStarted(db: Db) {
  return [
    { id: "profil", label: "Compléter le profil de votre entreprise", done: missingForRealBilling(db.company).length === 0, href: "/nouvelle-nav/parametres/entreprise" },
    { id: "banque", label: "Connecter votre banque ou ouvrir votre compte pro", done: db.accounts.some((a) => a.type !== "manual"), href: "/nouvelle-nav/comptes" },
    { id: "facture", label: "Créer votre première facture", done: db.invoices.some((i) => i.number), href: "/nouvelle-nav/facturation/factures/nouvelle" },
    { id: "einvoicing", label: "Activer la réception des factures électroniques", done: db.einvoicing.mandate === "signed", href: "/nouvelle-nav/parametres/facturation-electronique" },
    { id: "urssaf", label: "Connecter votre compte URSSAF", done: db.tax.urssafConnected, href: "/nouvelle-nav/parametres/comptabilite" },
    { id: "apparence", label: "Personnaliser vos documents", done: !!db.settings.customized, href: "/nouvelle-nav/parametres/facturation" },
  ];
}
