import { isPersoCategory, OUT_OF_BOOKS } from "../../_data/categories";
import { contactName, isBillable, URSSAF_RATES, urssafEstimate } from "../../_data/selectors";
import type { Db } from "../../_data/types";

export type Range = "3m" | "12m" | "year";

const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

/** Bornes de la période analysée (jusqu'à aujourd'hui). */
export function rangeBounds(range: Range, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  if (range === "3m") start.setMonth(start.getMonth() - 2);
  else if (range === "12m") start.setMonth(start.getMonth() - 11);
  else start.setMonth(0);
  return { start, end: now };
}

/** Transactions pro confirmées de la période (hors perso, hors apports et emprunts). */
function bookedPro(db: Db, start: Date, end: Date) {
  return db.transactions.filter((t) => {
    if (t.status !== "booked" || !t.categoryConfirmed) return false;
    if (isPersoCategory(t.category) || OUT_OF_BOOKS.includes(t.category ?? "")) return false;
    const d = new Date(t.date);
    return d >= start && d <= end;
  });
}

/** Recettes, dépenses, résultat, cotisations estimées, et la série mensuelle du graphique. */
export function analytics(db: Db, range: Range, now = new Date()) {
  const { start, end } = rangeBounds(range, now);
  const tx = bookedPro(db, start, end);
  const income = tx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const expenses = tx.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const months: { key: string; label: string; income: number; expenses: number }[] = [];
  for (const d = new Date(start); d <= end; d.setMonth(d.getMonth() + 1)) {
    months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: `${MONTHS[d.getMonth()]}${d.getMonth() === 0 ? ` ${d.getFullYear()}` : ""}`, income: 0, expenses: 0 });
  }
  tx.forEach((t) => {
    const d = new Date(t.date);
    const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (!m) return;
    if (t.amount > 0) m.income += t.amount;
    else m.expenses -= t.amount;
  });

  // Tops : clients (factures encaissées), postes de dépense, articles vendus (lignes de factures).
  const paid = db.invoices.filter((i) => isBillable(i) && i.date && new Date(i.date) >= start && i.status !== "cancelled");
  const byClient = new Map<string, number>();
  paid.forEach((i) => byClient.set(i.clientId, (byClient.get(i.clientId) ?? 0) + i.amountTTC));
  const topClients = [...byClient.entries()]
    .map(([id, v]) => ({ name: contactName(db, id), value: v }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const byCat = new Map<string, number>();
  tx.filter((t) => t.amount < 0).forEach((t) => byCat.set(t.category ?? "Autres", (byCat.get(t.category ?? "Autres") ?? 0) - t.amount));
  const topExpenses = [...byCat.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const byItem = new Map<string, number>();
  paid
    .filter((i) => i.type !== "deposit")
    .forEach((i) => i.lines.forEach((l) => l.unitPrice > 0 && byItem.set(l.label, (byItem.get(l.label) ?? 0) + l.quantity * l.unitPrice)));
  const topItems = [...byItem.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Cotisations estimées sur le chiffre d'affaires de la période.
  const contributions = urssafEstimate(db, income).amount;
  const pending = db.invoices.filter((i) => isBillable(i) && ["sent", "accepted", "payment_pending"].includes(i.status)).reduce((s, i) => s + i.amountTTC, 0);

  return { start, income, expenses, result: income - expenses, contributions, months, topClients, topExpenses, topItems, pending };
}

/** Plafonds de la micro-entreprise et seuils de franchise de TVA (valeurs 2023-2025, à revoir quand 2026 est publié). */
export function thresholds(db: Db, now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 1);
  const revenue = bookedPro(db, start, now)
    .filter((t) => t.amount > 0)
    .reduce((s, t) => s + t.amount, 0);
  const sale = db.tax.activity === "bic_vente";
  return {
    revenue,
    micro: { label: `Plafond micro-entreprise (${URSSAF_RATES[db.tax.activity].label.toLowerCase()})`, limit: sale ? 188_700 : 77_700 },
    vat: { label: "Seuil de franchise de TVA", limit: sale ? 85_000 : 37_500, applies: db.company?.vatRegime !== "reel" },
  };
}
