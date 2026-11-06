import type { AccountType, Db, PlanTier } from "./types";

// Règles de formule (Linear : D-13843, existant Abby). Lues par le backend (qui les applique) et par l'interface
// (qui les explique). Une seule source pour les deux.

export const PLAN_LABEL: Record<PlanTier, string> = { free: "Free", start: "Start", pro: "Pro", business: "Business" };
const RANK: Record<PlanTier, number> = { free: 0, start: 1, pro: 2, business: 3 };
export const atLeast = (tier: PlanTier, min: PlanTier) => RANK[tier] >= RANK[min];

/** Compte pro : ouvrable dès Start, et toujours utilisable une fois ouvert. */
export const canOpenProAccount = (tier: PlanTier) => atLeast(tier, "start");

/** Synchronisation bancaire : une banque en Pro, plusieurs en Business. */
export function bankLimit(tier: PlanTier) {
  if (tier === "business") return Infinity;
  if (tier === "pro") return 1;
  return 0;
}
export const canConnectBank = (db: Db) =>
  db.accounts.filter((a) => a.type === "bridge").length < bankLimit(db.plan.tier);

/** Compta (catégorie, ventilation, TVA, justificatif) : toujours sur le compte manuel, dès Pro sur les autres. */
export const canDoAccounting = (tier: PlanTier, type: AccountType) => type === "manual" || atLeast(tier, "pro");

/** Plan à proposer pour débloquer une action. */
export function upgradeFor(action: "pro_account" | "bank" | "accounting", db: Db): PlanTier {
  if (action === "pro_account") return "start";
  if (action === "bank") return db.accounts.some((a) => a.type === "bridge") || db.plan.tier === "pro" ? "business" : "pro";
  return "pro";
}
