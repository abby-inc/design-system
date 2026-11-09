import type {
  Banking,
  Card,
  CardContract,
  CardPlan,
  CardSettings,
  Db,
  SpendingLimit,
  Wire,
  WireFrequency,
  WireType,
} from "../_data/types";

/*
 * Backend simulé du compte pro : virements, bénéficiaires, cartes, RIB. Fidèle aux jalons Wires, Cards et
 * RIB Management du projet Linear « Compte pro » (voir docs/sujets/nouvelle-nav/compte-pro-*.md).
 * La validation forte (SCA) de Swan est simulée côté écran : une route n'est appelée qu'une fois consentie.
 */

export class BankingError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public data?: Record<string, unknown>,
  ) {
    super(message);
  }
}

type Body = Record<string, unknown>;
type Ctx = { db: Db; id: (p: string) => string; now: () => string; save: () => void };
export type BankingHandler = (params: Record<string, string>, body: Body, ctx: Ctx) => unknown;

const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();
const inDays = (n: number, hour = 9) => {
  const d = new Date(Date.now() + n * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};
export const normalizeIban = (s: string) => s.replace(/[\s-]/g, "").toUpperCase();
const last4 = () => String(1000 + Math.floor(Math.random() * 9000));

// --- Formules de carte (D-13084, D-13233) ---------------------------------------------------------

export const CARD_PLANS: Record<CardPlan, { label: string; tagline: string; price: string; ceiling: number; perks: string[] }> = {
  STANDARD: {
    label: "Standard",
    tagline: "La carte pour vos dépenses du quotidien.",
    price: "0 € /mois",
    ceiling: 10_000,
    perks: [
      "Paiements et retraits partout dans le monde",
      "Ajout à Apple Pay et Google Pay",
      "Plafond de dépenses jusqu'à 10 000 €/mois",
      "Frais de change à 2 %",
      "Garanties Mastercard essentielles",
    ],
  },
  PREMIUM: {
    label: "Premium",
    tagline: "La carte pour vos dépenses pro.",
    price: "7 € /mois",
    ceiling: 40_000,
    perks: [
      "Paiements et retraits partout dans le monde",
      "Ajout à Apple Pay et Google Pay",
      "Plafond de dépenses jusqu'à 40 000 €/mois",
      "Frais de change réduits à 1 %",
      "Assurance voyage d'affaires",
      "Franchise véhicule de location couverte en cas de dommage ou vol",
    ],
  },
};

export const defaultLimit = (plan: CardPlan): SpendingLimit => ({
  amount: CARD_PLANS[plan].ceiling,
  kind: "rolling",
  rollingPeriod: "month",
  rollingCount: 1,
  calendarFrequency: "monthly",
  weekday: 1,
  monthDay: 1,
  hour: 0,
});
export const DEFAULT_SETTINGS: CardSettings = { online: true, atm: true, international: true, nonEur: true };

// --- Données de départ ------------------------------------------------------------------------------

export function newBanking(): Banking {
  return {
    holder: "CAMILLE DURAND",
    bic: "SNNNFR22XXX",
    address: "12 rue de l'Exemple, Paris, 75011, France",
    companyAddress: "12 rue de l'Exemple, 75011 Paris",
    holderPhone: "+336*****020",
    beneficiaries: [],
    wires: [],
    interest: { international: false, grouped: false },
    contract: null,
    contractState: "none",
  };
}

/** Compte pro déjà utilisé : bénéficiaires, historique, virements à venir, carte virtuelle Standard. */
export function seedBanking(): Banking {
  const b = newBanking();
  const ben = (name: string, iban: string, days: number) => ({ id: `ben_${name.split(" ")[0].toLowerCase()}`, name, iban, createdAt: inDays(-days) });
  b.beneficiaries = [
    ben("Coworking Fictif", "FR7630004000031234567890143", 120),
    ben("Imprimerie Exemple", "FR7612548029989876543210917", 60),
    ben("Camille Durand (perso)", "FR7610278060610001020480101", 200),
  ];
  const w = (p: Partial<Wire> & Pick<Wire, "id" | "type" | "status" | "amount" | "executionDate">, i: number): Wire => ({
    beneficiary: { name: b.beneficiaries[i].name, iban: b.beneficiaries[i].iban },
    ...p,
  });
  b.wires = [
    w({ id: "wire_1", type: "INSTANT", status: "PENDING", amount: 180, label: "Flyers salon", executionDate: inDays(0, 11) }, 1),
    w({ id: "wire_2", type: "STANDARD", status: "BOOKED", amount: 450, label: "Loyer bureau", executionDate: inDays(-5), origin: "RECURRENT" }, 0),
    w({ id: "wire_3", type: "INSTANT", status: "REJECTED", amount: 1200, executionDate: inDays(-9, 15), rejectionReason: "BeneficiaryBankNotReachable" }, 2),
    w({ id: "wire_4", type: "INSTANT", status: "BOOKED", amount: 1200, label: "Rémunération", executionDate: inDays(-9, 16) }, 2),
    w({ id: "wire_5", type: "STANDARD", status: "BOOKED", amount: 96, label: "Cartes de visite", executionDate: inDays(-21) }, 1),
    w({ id: "wire_up_1", type: "UPCOMING", status: "UPCOMING", amount: 320, label: "Acompte impression", executionDate: inDays(6) }, 1),
    w({ id: "wire_rec_1", type: "RECURRENT", status: "UPCOMING", amount: 450, label: "Loyer bureau", frequency: "MONTHLY", startDate: inDays(-35), executionDate: inDays(25) }, 0),
  ];
  b.contract = {
    plan: "STANDARD",
    cards: [{ id: "card_v", kind: "virtual", last4: "7703", status: "active" }],
    limit: defaultLimit("STANDARD"),
    spent: 2000,
    settings: { ...DEFAULT_SETTINGS },
  };
  b.contractState = "active";
  return b;
}

// --- Règles ----------------------------------------------------------------------------------------

function banking(db: Db): Banking {
  if (!db.accounts.some((a) => a.type === "pro")) throw new BankingError(403, "Ouvrez d'abord votre compte pro", "wire.plan_not_eligible");
  db.banking ??= newBanking();
  return db.banking;
}

export function proBalance(db: Db) {
  const pro = db.accounts.find((a) => a.type === "pro");
  if (!pro) return 0;
  return db.transactions
    .filter((t) => t.accountId === pro.id && t.status === "booked")
    .reduce((s, t) => s + t.amount, pro.openingBalance);
}

export function proRib(db: Db) {
  const b = banking(db);
  const pro = db.accounts.find((a) => a.type === "pro")!;
  return { holder: b.holder, iban: normalizeIban(pro.iban ?? ""), bic: b.bic, address: b.address };
}

/** RIB pro défini comme RIB de facturation (isDefaultBilling) : égalité d'IBAN normalisé (D-12197). */
export function isProBillingRib(db: Db) {
  const b = db.banking;
  return !!b?.billingRib && normalizeIban(b.billingRib.iban) === proRib(db).iban;
}

const NAME_RE = /^[\p{L}\p{N} '’,.-]+$/u;
function validateBeneficiary(db: Db, name: string, iban: string) {
  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = "Ce champ est requis";
  else if (name.trim().length > 70 || !NAME_RE.test(name.trim())) errors.name = "Ce nom n'est pas valide";
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) {
    errors.iban = "L'IBAN n'est pas valide. Vérifiez qu'il ne manque aucun caractère, inversé ou mal saisi.";
  }
  if (Object.keys(errors).length) throw new BankingError(422, "Formulaire invalide", "validation", errors);
  if (iban === proRib(db).iban) throw new BankingError(400, "Vous ne pouvez pas vous faire un virement vers ce compte pro", "beneficiary.is_own_account");
}

/** Annuaire simulé des banques : titulaire réel d'un IBAN, pour la Verification of Payee. */
const PAYEE_REGISTRY: Record<string, string> = {
  FR7630006000011234567890189: "Marie Dupont",
  FR7611315000011234567890138: "SARL Bureau Fictif",
};
const tokens = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).filter(Boolean);

function verifyPayee(name: string, iban: string): { result: "Match" | "CloseMatch" | "NoMatch" | "NotPossible"; suggestion?: string } {
  if (iban.startsWith("FR7699")) return { result: "NotPossible" };
  const holder = PAYEE_REGISTRY[iban];
  if (!holder) return { result: "Match" };
  if (tokens(holder).join(" ") === tokens(name).join(" ")) return { result: "Match" };
  return tokens(name).some((t) => tokens(holder).includes(t)) ? { result: "CloseMatch", suggestion: holder } : { result: "NoMatch" };
}

const parisDate = (s: string) => new Date(s).getTime();

function validateSchedule(type: WireType, b: Body) {
  const now = Date.now();
  if (type === "UPCOMING") {
    const at = parisDate(String(b.date));
    if (Number.isNaN(at) || at < now - 15 * 60_000) throw new BankingError(400, "La date d'envoi est passée", "wire.date_in_past");
    if (at > now + 364 * DAY) throw new BankingError(400, "La date d'envoi ne peut pas dépasser un an", "wire.date_too_far");
  }
  if (type === "RECURRENT") {
    const start = parisDate(String(b.startDate));
    if (Number.isNaN(start) || start < now - 15 * 60_000) throw new BankingError(400, "La date de début est passée", "wire.date_in_past");
    if (start > now + 365 * DAY) throw new BankingError(400, "La date de début ne peut pas dépasser un an", "wire.date_too_far");
    if (b.endDate) {
      const end = parisDate(String(b.endDate));
      if (end < start) throw new BankingError(400, "La date de fin doit suivre la date de début", "wire.end_date_before_start_date");
      if (end > now + 3650 * DAY) throw new BankingError(400, "La date de fin ne peut pas dépasser 10 ans", "wire.end_date_too_far");
    }
  }
}

export function nextOccurrence(startIso: string, freq: WireFrequency) {
  const d = new Date(startIso);
  while (d.getTime() < Date.now()) {
    if (freq === "DAILY") d.setDate(d.getDate() + 1);
    else if (freq === "WEEKLY") d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + 1);
  }
  return d.toISOString();
}

/** Débit du virement sur le compte pro : une transaction « VIR SEPA … » rejoint la liste des transactions. */
function bookDebit(ctx: Ctx, w: Wire) {
  const pro = ctx.db.accounts.find((a) => a.type === "pro")!;
  ctx.db.transactions.push({
    id: ctx.id("t"),
    accountId: pro.id,
    date: ctx.now(),
    label: `VIR SEPA ${w.beneficiary.name.toUpperCase()}`,
    amount: -w.amount,
    status: "booked",
    categoryConfirmed: false,
    hasReceipt: false,
    paymentMethod: "transfer",
  });
}

function contract(db: Db): CardContract {
  const c = banking(db).contract;
  if (!c) throw new BankingError(404, "Aucune carte");
  return c;
}
function card(db: Db, cardId: string): Card {
  const c = contract(db).cards.find((x) => x.id === cardId);
  if (!c) throw new BankingError(404, "Carte introuvable");
  return c;
}
const canOrderCard = (db: Db) => db.plan.tier !== "free";
function assertCanOrder(db: Db) {
  if (!canOrderCard(db)) throw new BankingError(402, "Passez au plan Start pour créer ou commander une carte", "card.plan_not_eligible");
}

// --- Routes -----------------------------------------------------------------------------------------

export const bankingRoutes: [string, string, BankingHandler][] = [
  // RIB
  [
    "POST",
    "/banking/rib/default-billing",
    (_p, _b, { db }) => {
      const rib = proRib(db);
      banking(db).billingRib = { bank: "Compte pro Abby", iban: rib.iban, bic: rib.bic };
      return { ok: true };
    },
  ],
  [
    "POST",
    "/banking/rib/dismiss",
    (_p, _b, { db }) => {
      banking(db).ribBannerDismissedUntil = iso(Date.now() + 30 * DAY);
      return { ok: true };
    },
  ],

  // Bénéficiaires
  [
    "POST",
    "/banking/beneficiaries",
    (_p, body, ctx) => {
      const b = banking(ctx.db);
      const name = String(body.name ?? "").trim();
      const iban = normalizeIban(String(body.iban ?? ""));
      validateBeneficiary(ctx.db, name, iban);
      if (b.beneficiaries.some((x) => x.iban === iban)) {
        throw new BankingError(409, "Ce bénéficiaire existe déjà. Cet IBAN est déjà enregistré dans vos bénéficiaires.", "beneficiary.duplicate", { field: "iban" });
      }
      if (!body.force) {
        const vop = verifyPayee(name, iban);
        if (vop.result === "CloseMatch") throw new BankingError(400, "Le nom est légèrement différent", "beneficiary.name_mismatch", { suggestion: vop.suggestion });
        if (vop.result === "NoMatch") throw new BankingError(400, "Le nom est légèrement différent", "beneficiary.name_no_match");
        if (vop.result === "NotPossible") throw new BankingError(400, "Le nom est légèrement différent", "beneficiary.verification_unavailable");
      }
      // Vérification seule (VoP avant le consentement Swan) : rien n'est créé.
      if (body.verifyOnly) return { verified: true };
      const created = { id: ctx.id("ben"), name, iban, createdAt: ctx.now() };
      b.beneficiaries.push(created);
      return created;
    },
  ],

  // Virements
  [
    "POST",
    "/banking/wires",
    (_p, body, ctx) => {
      const b = banking(ctx.db);
      const type = String(body.type ?? "INSTANT") as WireType;
      const amount = Math.round(Number(body.amount) * 100) / 100;
      const label = String(body.label ?? "").trim() || undefined;
      let name = String(body.name ?? "");
      let iban = normalizeIban(String(body.iban ?? ""));
      if (body.beneficiaryId) {
        const ben = b.beneficiaries.find((x) => x.id === body.beneficiaryId);
        if (!ben) throw new BankingError(404, "Bénéficiaire introuvable");
        name = ben.name;
        iban = ben.iban;
      } else {
        validateBeneficiary(ctx.db, name, iban);
        if (iban === proRib(ctx.db).iban) throw new BankingError(400, "Vous ne pouvez pas vous faire un virement vers ce compte pro", "wire.beneficiary_is_own_account");
      }
      if (!(amount > 0)) throw new BankingError(400, "Saisissez un montant", "wire.amount_invalid");
      if (label && label.length > 140) throw new BankingError(400, "140 caractères au plus", "wire.label_too_long");
      if (type === "INSTANT" && amount > 100_000) throw new BankingError(400, "Au-delà de 100 000 €, choisissez un virement normal", "wire.instant_amount_above_limit");
      if ((type === "INSTANT" || type === "STANDARD") && amount > proBalance(ctx.db)) {
        throw new BankingError(400, "Solde insuffisant", "wire.amount_above_balance");
      }
      validateSchedule(type, body);
      // Bénéficiaire enregistré au passage (interrupteur « Enregistrer ce bénéficiaire ») : un IBAN connu est réutilisé.
      if (!body.beneficiaryId && body.save && !b.beneficiaries.some((x) => x.iban === iban)) {
        b.beneficiaries.push({ id: ctx.id("ben"), name: name.trim(), iban, createdAt: ctx.now() });
      }
      const wire: Wire = {
        id: ctx.id("wire"),
        type,
        status: type === "INSTANT" ? "BOOKED" : type === "STANDARD" ? "PENDING" : "UPCOMING",
        beneficiary: { name: name.trim(), iban },
        amount,
        label,
        executionDate:
          type === "UPCOMING" ? String(body.date) : type === "RECURRENT" ? nextOccurrence(String(body.startDate), body.frequency as WireFrequency) : ctx.now(),
        ...(type === "RECURRENT"
          ? { frequency: body.frequency as WireFrequency, startDate: String(body.startDate), endDate: body.endDate ? String(body.endDate) : undefined }
          : {}),
      };
      b.wires.unshift(wire);
      if (type === "INSTANT" || type === "STANDARD") bookDebit(ctx, wire);
      return wire;
    },
  ],
  [
    "POST",
    "/banking/wires/:id/cancel",
    (p, _b, { db }) => {
      const w = banking(db).wires.find((x) => x.id === p.id);
      if (!w) throw new BankingError(404, "Virement introuvable");
      if (w.status !== "UPCOMING") throw new BankingError(409, "Ce virement est déjà parti", "wire.not_cancelable");
      w.status = "CANCELED";
      return w;
    },
  ],
  [
    "POST",
    "/banking/wires/interest",
    (_p, body, { db }) => {
      const kind = body.kind === "grouped" ? "grouped" : "international";
      banking(db).interest[kind] = true;
      return { ok: true };
    },
  ],

  // Cartes
  [
    "POST",
    "/banking/cards/order",
    (_p, body, ctx) => {
      const b = banking(ctx.db);
      assertCanOrder(ctx.db);
      if (b.contractState === "active") throw new BankingError(409, "Vous avez déjà une carte");
      if (b.contractState === "terminated" && b.terminatedUntil && Date.parse(b.terminatedUntil) > Date.now()) {
        throw new BankingError(409, "Vous pourrez créer une nouvelle carte après le délai de 30 jours");
      }
      const plan = (body.plan === "PREMIUM" ? "PREMIUM" : "STANDARD") as CardPlan;
      const cards: Card[] = [{ id: ctx.id("card"), kind: "virtual", last4: last4(), status: "active" }];
      if (body.withPhysical) {
        cards.push({ id: ctx.id("card"), kind: "physical", last4: last4(), status: "processing", address: String(body.address ?? b.companyAddress) });
      }
      b.contract = { plan, cards, limit: defaultLimit(plan), spent: 0, settings: { ...DEFAULT_SETTINGS } };
      b.contractState = "active";
      delete b.terminatedUntil;
      delete b.swanCanceledBoth;
      return b.contract;
    },
  ],
  [
    "POST",
    "/banking/cards/physical",
    (_p, body, ctx) => {
      assertCanOrder(ctx.db);
      const c = contract(ctx.db);
      if (c.cards.some((x) => x.kind === "physical" && x.status !== "canceled")) throw new BankingError(409, "Vous avez déjà une carte physique");
      c.cards = c.cards.filter((x) => x.kind !== "physical");
      c.cards.push({ id: ctx.id("card"), kind: "physical", last4: last4(), status: "processing", address: String(body.address ?? banking(ctx.db).companyAddress) });
      return c;
    },
  ],
  [
    "POST",
    "/banking/cards/:id/activate",
    (p, body, { db }) => {
      const c = card(db, p.id);
      if (c.status !== "to_activate") throw new BankingError(409, "Cette carte n'est pas à activer");
      if (!/^\d{10}$/.test(String(body.identifier ?? "").trim())) throw new BankingError(422, "L'identifiant compte 10 chiffres", "validation", { identifier: "Saisissez les 10 chiffres inscrits au dos de votre carte" });
      c.status = "active";
      delete c.deliveryDate;
      return c;
    },
  ],
  [
    "PATCH",
    "/banking/cards/limit",
    (_p, body, { db }) => {
      const c = contract(db);
      const amount = Number(body.amount);
      if (!(amount > 0)) throw new BankingError(422, "La limite doit être supérieure à 0 €");
      if (amount > CARD_PLANS[c.plan].ceiling) throw new BankingError(422, `${CARD_PLANS[c.plan].ceiling} € maximum`);
      c.limit = { ...c.limit, ...(body as Partial<SpendingLimit>), amount };
      return c;
    },
  ],
  [
    "PATCH",
    "/banking/cards/settings",
    (_p, body, { db }) => {
      const c = contract(db);
      c.settings = { ...c.settings, ...(body as Partial<CardSettings>) };
      return c;
    },
  ],
  [
    "POST",
    "/banking/cards/:id/block",
    (p, _b, { db }) => {
      const c = card(db, p.id);
      if (c.kind !== "physical") throw new BankingError(400, "Possible uniquement sur la carte physique.");
      c.status = "blocked";
      c.blockedBy = "user";
      return c;
    },
  ],
  [
    "POST",
    "/banking/cards/:id/unblock",
    (p, _b, { db }) => {
      const c = card(db, p.id);
      if (c.blockedBy === "swan") throw new BankingError(403, "Cette carte ne peut être débloquée que par le support");
      if (c.blockedBy === "pin" && c.pinUnlockAt && Date.parse(c.pinUnlockAt) > Date.now()) throw new BankingError(409, "Le délai de 24 h n'est pas écoulé");
      c.status = "active";
      delete c.blockedBy;
      delete c.pinUnlockAt;
      return c;
    },
  ],
  [
    "POST",
    "/banking/cards/:id/oppose",
    (p, _b, { db }) => {
      const b = banking(db);
      const c = card(db, p.id);
      if (c.kind === "virtual") {
        // Opposition sur la virtuelle : tout le contrat est annulé, retour à l'état sans carte.
        b.contract = null;
        b.contractState = "none";
        return { contract: "canceled" };
      }
      contract(db).cards = contract(db).cards.filter((x) => x.id !== c.id);
      return { contract: "active" };
    },
  ],
  [
    "POST",
    "/banking/cards/terminate",
    (_p, _b, { db }) => {
      const b = banking(db);
      contract(db);
      b.contract = null;
      b.contractState = "terminated";
      b.terminatedUntil = iso(Date.now() + 30 * DAY);
      return { terminatedUntil: b.terminatedUntil };
    },
  ],

  // Événements Swan (panneau de démo)
  [
    "POST",
    "/webhooks/swan/cards/:event",
    (p, _b, { db }) => {
      const b = banking(db);
      const c = contract(db);
      const physical = c.cards.find((x) => x.kind === "physical");
      const need = () => {
        if (!physical) throw new BankingError(409, "Commandez d'abord une carte physique");
        return physical;
      };
      switch (p.event) {
        case "ready": {
          const ph = need();
          ph.status = "to_activate";
          ph.deliveryDate = inDays(4);
          break;
        }
        case "pin_block": {
          const ph = need();
          ph.status = "blocked";
          ph.blockedBy = "pin";
          ph.pinUnlockAt = iso(Date.now() + 24 * 3_600_000);
          break;
        }
        case "pin_unlock_now": {
          const ph = need();
          if (ph.blockedBy === "pin") ph.pinUnlockAt = iso(Date.now() - 1000);
          break;
        }
        case "swan_block": {
          const ph = need();
          ph.status = "blocked";
          ph.blockedBy = "swan";
          break;
        }
        case "fraud":
        case "undelivered": {
          const ph = need();
          ph.status = "canceled";
          ph.canceledReason = p.event;
          break;
        }
        case "contract_cancel":
          b.swanCanceledBoth = !!physical;
          b.contract = null;
          b.contractState = "swan_canceled";
          break;
        case "spend":
          c.spent = Math.min(c.limit.amount, c.spent + 850);
          break;
        default:
          throw new BankingError(400, "Événement inconnu");
      }
      return { ok: true };
    },
  ],
  [
    "POST",
    "/webhooks/swan/wires/settle",
    (_p, body, { db }) => {
      const b = banking(db);
      let n = 0;
      b.wires.forEach((w) => {
        if (w.status !== "PENDING") return;
        w.status = body.reject ? "REJECTED" : "BOOKED";
        if (body.reject) w.rejectionReason = "InsufficientFunds";
        n += 1;
      });
      return { settled: n };
    },
  ],
];

// --- Messages de rejet (13 familles, annexe T-4923) -------------------------------------------------

const REJECTION_FAMILIES: [string[], string][] = [
  [["InsufficientFunds"], "Solde insuffisant pour ce virement."],
  [["TransactionAmountLimitExceeded"], "Ce montant dépasse le plafond autorisé par virement."],
  [["PeriodAmountLimitExceeded", "PeriodNbTransactionLimitExceeded"], "Vous avez atteint le plafond de virements sur la période. Réessayez plus tard."],
  [["BeneficiaryMissingOrIncorrect", "BeneficiaryMismatch", "IbanInvalid", "AccountUnknown"], "Les coordonnées du bénéficiaire sont incorrectes ou inconnues de sa banque. Vérifiez le nom et l'IBAN."],
  [["AccountClosed", "AccountHolderDeceased", "AccountSuspended", "IbanSuspended"], "Le compte du bénéficiaire est clos ou bloqué, il ne peut pas recevoir ce virement."],
  [["BeneficiaryBankNotReachable", "CreditorBankOffline", "CreditorBankTimeout", "CreditorBankTechnicalErrorOccurred"], "La banque du bénéficiaire ne répond pas ou n'accepte pas ce type de virement. Réessayez plus tard ou choisissez un virement standard."],
  [["SwanOffline", "SwanTimeout", "SwanTechnicalErrorOccurred", "PartnerTechnicalErrorOccurred"], "Un incident technique a empêché le virement. Il n'a pas été effectué, réessayez plus tard."],
  [["DateInvalid", "DateMissing", "InvalidTransferDate"], "La date d'exécution demandée n'est pas valide."],
  [["InvalidOrMissingAmount", "AmountMismatch"], "Le montant du virement n'est pas valide."],
  [["TransactionDuplicated"], "Un virement identique vient d'être envoyé."],
  [["TransactionOnAccountTypeNotAllowed", "TransactionTypeNotAllowed"], "Ce type de virement n'est pas autorisé sur votre compte."],
  [["AccountMembershipRefused"], "Vous n'avez pas les droits nécessaires pour effectuer ce virement."],
];
export function rejectionMessage(code?: string) {
  return REJECTION_FAMILIES.find(([codes]) => code && codes.includes(code))?.[1] ?? "Le virement a été refusé. Contactez le support pour en savoir plus.";
}
