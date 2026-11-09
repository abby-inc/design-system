import { isPersoCategory } from "../_data/categories";
import type { AiField, Contact, Invoice, Split, Transaction } from "../_data/types";

/*
 * IA simulée : ce qu'Abby remplit seule sur une transaction. Rien n'est à confirmer : ce qu'elle pose compte tout
 * de suite dans la compta. Chaque champ rempli garde la marque `ai` (tag « Suggérée ») tant que l'utilisateur n'y a
 * pas touché. Elle ne devine pas tout : un libellé inconnu reste « À catégoriser ».
 */

const MERCHANTS: Record<string, { name: string; category?: string }> = {
  AMAZON: { name: "Amazon", category: "Fournitures et petit équipement" },
  ADOBE: { name: "Adobe", category: "Abonnements logiciels" },
  SNCF: { name: "SNCF", category: "Transports et déplacements" },
  BISTROT: { name: "Le Bistrot Fictif", category: "Repas hors domicile" },
  COMPTOIR: { name: "Le Comptoir Fictif", category: "Repas hors domicile" },
  "FREE MOBILE": { name: "Free Mobile", category: "Téléphone et internet" },
  NOTION: { name: "Notion", category: "Abonnements logiciels" },
  UBER: { name: "Uber", category: "Transports et déplacements" },
  FNAC: { name: "Fnac", category: "Fournitures et petit équipement" },
  HOTEL: { name: "Hôtel Démo Lyon", category: "Hébergement" },
  TOTALENERGIES: { name: "TotalEnergies", category: "Carburant" },
  BOULANGERIE: { name: "Boulangerie Imaginaire", category: "Repas hors domicile" },
  OVH: { name: "OVHcloud", category: "Abonnements logiciels" },
  COWORKING: { name: "Coworking Fictif", category: "Loyer et charges" },
  URSSAF: { name: "URSSAF", category: "Cotisations URSSAF" },
  IMPRIMERIE: { name: "Imprimerie Exemple", category: "Publicité et marketing" },
  MONOPRIX: { name: "Monoprix", category: "Fournitures et petit équipement" },
  GOOGLE: { name: "Google", category: "Abonnements logiciels" },
  BOUYGUES: { name: "Bouygues Telecom", category: "Téléphone et internet" },
  "LEROY MERLIN": { name: "Leroy Merlin", category: "Fournitures et petit équipement" },
  TAXI: { name: "Taxi G7", category: "Transports et déplacements" },
  CARREFOUR: { name: "Carrefour City", category: "Courses" },
  EDF: { name: "EDF", category: "Énergie" },
  PHARMACIE: { name: "Pharmacie Centrale", category: "Pharmacie" },
  OPENAI: { name: "OpenAI", category: "Abonnements logiciels" },
  FIGMA: { name: "Figma", category: "Abonnements logiciels" },
  "ATELIER DEMO": { name: "Atelier Démo", category: "Prestations de services (BNC)" },
  "CAFE FICTIF": { name: "Café Fictif", category: "Prestations de services (BNC)" },
  "STUDIO EXEMPLE": { name: "Studio Exemple", category: "Prestations de services (BNC)" },
  "LIBRAIRIE IMAGINAIRE": { name: "Librairie Imaginaire", category: "Prestations de services (BNC)" },
  "CLIENT EXEMPLE": { name: "Client Exemple", category: "Prestations de services (BNC)" },
  "FRAIS TENUE": { name: "Compte pro", category: "Frais bancaires" },
};

/** Clé d'un libellé pour retenir les choix : le commerçant reconnu, sinon le libellé sans chiffres ni références. */
export function labelKey(label: string) {
  const L = label.toUpperCase();
  const key = Object.keys(MERCHANTS).find((k) => L.includes(k));
  if (key) return key;
  return L.replace(/[0-9*#/.-]+/g, " ").replace(/\b(CB|PRLV|VIR|SEPA|FACTURE|F)\b/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 3).join(" ");
}

export function recognize(label: string) {
  const L = label.toUpperCase();
  const key = Object.keys(MERCHANTS).find((k) => L.includes(k));
  return key ? MERCHANTS[key] : undefined;
}

const NO_VAT = ["Cotisations URSSAF", "Frais bancaires", "Loyer et charges", "Prestations de services (BNC)", "Vente de marchandises (BIC)", "Apport personnel", "Emprunt"];
export const defaultVat = (category: string) => (isPersoCategory(category) || NO_VAT.includes(category) ? undefined : 20);

const mark = (t: Transaction, f: AiField) => {
  if (!t.ai?.includes(f)) t.ai = [...(t.ai ?? []), f];
};

/** Ce qu'Abby remplit sur une transaction bancaire : catégorie et TVA, fournisseur, justificatif d'une facture. */
export function autofill(t: Transaction, ctx: { contacts: Contact[]; invoices: Invoice[]; memory?: Record<string, string> }) {
  const m = recognize(t.label);
  // Ce que l'utilisateur a déjà choisi pour ce commerçant passe avant ce qu'Abby devine.
  const remembered = ctx.memory?.[labelKey(t.label)];
  if (!t.categoryConfirmed && remembered) {
    t.category = remembered;
    t.vatRate = defaultVat(remembered);
    t.categoryConfirmed = true;
    mark(t, "category");
    t.aiSource = "memory";
  }
  if (!t.categoryConfirmed) {
    const category = t.categorySuggested ?? m?.category;
    if (category) {
      t.category = category;
      t.vatRate = defaultVat(category);
      t.categoryConfirmed = true;
      mark(t, "category");
      t.aiSource = t.aiSource ?? "label";
    }
  }
  delete t.categorySuggested;
  if (!t.counterparty && m) {
    t.counterparty = ctx.contacts.find((c) => c.name === m.name)?.name ?? m.name;
    mark(t, "counterparty");
  }
  const inv = ctx.invoices.find((i) => i.id === t.invoiceId);
  if (inv && t.status === "booked" && !t.hasReceipt) {
    t.hasReceipt = true;
    t.receiptName = `Facture ${inv.number}.pdf`;
    mark(t, "receipt");
    t.aiSource = "invoice";
  }
  return t;
}

/*
 * Lecture d'un justificatif déposé (OCR simulé). Un ticket en dit plus que le libellé bancaire : le vrai fournisseur,
 * les lignes et leurs taux de TVA. Abby préremplit ce que l'utilisateur n'a pas choisi lui-même ; ce qu'il a posé
 * reste intact. Un libellé inconnu (CB SUMUP *ETAL) devient lisible grâce au ticket.
 */
type ReceiptRead = { file: string; supplier: string; lines: { category: string; share: number; vatRate?: number }[] };

const RECEIPTS: Record<string, ReceiptRead> = {
  "SUMUP *ETAL": {
    file: "ticket-primeur-du-marche.jpg",
    supplier: "Primeur du Marché",
    lines: [
      { category: "Achats de marchandises", share: 0.6, vatRate: 5.5 },
      { category: "Fournitures et petit équipement", share: 0.4, vatRate: 20 },
    ],
  },
  GOCARDLESS: {
    file: "facture-logiciel-exemple.pdf",
    supplier: "Logiciel Exemple",
    lines: [{ category: "Abonnements logiciels", share: 1, vatRate: 20 }],
  },
  FNAC: {
    file: "ticket-fnac.pdf",
    supplier: "Fnac",
    lines: [
      { category: "Matériel informatique", share: 0.7, vatRate: 20 },
      { category: "Fournitures et petit équipement", share: 0.3, vatRate: 20 },
    ],
  },
};

export function readReceipt(t: Transaction, ctx: { contacts: Contact[] }) {
  const L = t.label.toUpperCase();
  const key = Object.keys(RECEIPTS).find((k) => L.includes(k));
  const m = recognize(t.label);
  const read: ReceiptRead | undefined =
    (key && RECEIPTS[key]) ||
    (m?.category ? { file: `justificatif-${m.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`, supplier: m.name, lines: [{ category: m.category, share: 1, vatRate: defaultVat(m.category) }] } : undefined);

  t.hasReceipt = true;
  t.receiptName = read?.file ?? "justificatif.pdf";
  t.ai = t.ai?.filter((f) => f !== "receipt");
  if (!read) return { prefilled: false };

  let prefilled = false;
  // Fournisseur : seulement s'il est vide ou posé par Abby.
  if (!t.counterparty || t.ai?.includes("counterparty")) {
    t.counterparty = ctx.contacts.find((c) => c.name === read.supplier)?.name ?? read.supplier;
    mark(t, "counterparty");
    prefilled = true;
  }
  // Ventilation : seulement si l'utilisateur ne l'a pas choisie lui-même.
  if (!t.categoryConfirmed || t.ai?.includes("category")) {
    const abs = Math.abs(t.amount);
    const sign = Math.sign(t.amount) || 1;
    let left = abs;
    const splits: Split[] = read.lines.map((l, i) => {
      const amount = i === read.lines.length - 1 ? Math.round(left * 100) / 100 : Math.round(abs * l.share * 100) / 100;
      left -= amount;
      return { category: l.category, amount: sign * amount, vatRate: isPersoCategory(l.category) ? undefined : l.vatRate };
    });
    t.splits = splits.length > 1 ? splits : undefined;
    t.category = splits[0].category;
    t.vatRate = splits.length === 1 ? splits[0].vatRate : undefined;
    t.categoryConfirmed = true;
    mark(t, "category");
    prefilled = true;
  }
  if (prefilled) t.aiSource = "receipt";
  return { prefilled };
}
