import { isPersoCategory } from "../_data/categories";
import type { AiField, Contact, Invoice, Transaction } from "../_data/types";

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
export function autofill(t: Transaction, ctx: { contacts: Contact[]; invoices: Invoice[] }) {
  const m = recognize(t.label);
  if (!t.categoryConfirmed) {
    const category = t.categorySuggested ?? m?.category;
    if (category) {
      t.category = category;
      t.vatRate = defaultVat(category);
      t.categoryConfirmed = true;
      mark(t, "category");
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
  }
  return t;
}
