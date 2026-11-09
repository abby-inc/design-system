import { buildScenario } from "../_data/scenarios";
import { MANUAL_ACCOUNT_ID } from "../_data/scenarios/helpers";
import { SALES_CATEGORY } from "../_data/categories";
import { autofill, defaultVat, labelKey, readReceipt } from "./ai";
import { BankingError, bankingRoutes, newBanking } from "./banking";
import { canConnectBank, canDoAccounting, canOpenProAccount, PLAN_LABEL, upgradeFor } from "../_data/plans";
import { invoiceTotals, missingForRealBilling } from "../_data/selectors";
import type {
  Account,
  Article,
  BillingSettings,
  Company,
  Contact,
  Db,
  InboxEvent,
  Invoice,
  InvoiceLine,
  InvoiceStatus,
  Payment,
  PaymentMethod,
  PlanTier,
  ReceivedInvoice,
  Recurrence,
  SalesDocType,
  ScenarioId,
  Split,
  TaxProfile,
  Transaction,
} from "../_data/types";

/*
 * Backend simulé. Il tourne dans le navigateur, mais se comporte comme un serveur :
 * - une base persistée (localStorage), que l'interface ne touche jamais directement ;
 * - des routes REST (méthode + chemin + corps), qui renvoient des données ou une erreur HTTP ;
 * - toutes les règles métier de la spec (§9) vivent ici, pas dans les écrans.
 * Les « webhooks » (/webhooks/…) simulent ce qui viendrait de l'extérieur : facturation électronique, banque.
 * Pour brancher un vrai backend plus tard : remplacer client.ts par des fetch vers les mêmes routes.
 */

const STORAGE_KEY = "abby-nouvelle-nav:server-db:v19";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string, // code métier (ex. « beneficiary.name_mismatch »)
    public data?: Record<string, unknown>, // précisions : erreurs par champ, suggestion de nom…
  ) {
    super(message);
  }
}

// --- Persistance ---------------------------------------------------------------------------------

let db: Db | null = null;

function load(): Db {
  if (db) return db;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) db = JSON.parse(raw) as Db;
  } catch {
    /* base illisible : on repart du scénario par défaut */
  }
  if (!db) db = buildScenario("freelance");
  return db;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* stockage indisponible : la base reste en mémoire */
  }
}

function id(prefix: string) {
  const d = load();
  d.seq += 1;
  return `${prefix}_${d.seq}`;
}

const now = () => new Date().toISOString();

/** Champs modifiables d'un brouillon ; le total TTC est toujours recalculé. */
function applyDraft(inv: Invoice, b: Record<string, unknown>) {
  if (b.clientId) inv.clientId = String(b.clientId);
  if (b.lines) inv.lines = b.lines as InvoiceLine[];
  if ("vatRate" in b) inv.vatRate = b.vatRate ? Number(b.vatRate) : undefined;
  if ("paymentTermDays" in b) inv.paymentTermDays = b.paymentTermDays === null || b.paymentTermDays === undefined ? undefined : Number(b.paymentTermDays);
  if ("validityDays" in b) inv.validityDays = b.validityDays ? Number(b.validityDays) : undefined;
  if ("note" in b) inv.note = b.note ? String(b.note) : undefined;
  if ("title" in b) inv.title = b.title ? String(b.title) : undefined;
  if ("deliveryDate" in b) inv.deliveryDate = b.deliveryDate ? String(b.deliveryDate) : undefined;
  if ("discount" in b) inv.discount = (b.discount as Invoice["discount"]) ?? undefined;
  if ("currency" in b) inv.currency = b.currency ? String(b.currency) : undefined;
  if ("locale" in b) inv.locale = b.locale === "en" ? "en" : undefined;
  if ("onlinePayment" in b) inv.onlinePayment = Boolean(b.onlinePayment);
  if ("immediateAdvance" in b) inv.immediateAdvance = b.immediateAdvance ? "pending" : undefined;
  if ("dueDate" in b) inv.dueDate = b.dueDate ? String(b.dueDate) : undefined;
  if ("receivingAccountId" in b) inv.receivingAccountId = b.receivingAccountId ? String(b.receivingAccountId) : undefined;
  inv.amountTTC = invoiceTotals(inv.lines, inv.vatRate, inv.discount).ttc;
}

const str = (v: unknown) => (v ? String(v) : undefined);

function pickContact(b: Record<string, unknown>, prev?: Contact): Partial<Contact> {
  const out: Partial<Contact> = {};
  for (const k of ["email", "address", "siret", "vatNumber", "iban", "phone"] as const) if (k in b) out[k] = str(b[k]);
  if ("persons" in b) out.persons = (b.persons as Contact["persons"]) ?? prev?.persons;
  if ("defaultTermDays" in b) out.defaultTermDays = b.defaultTermDays === null ? undefined : Number(b.defaultTermDays);
  if ("sapImmediate" in b) out.sapImmediate = Boolean(b.sapImmediate);
  return out;
}

function pickArticle(b: Record<string, unknown>): Partial<Article> {
  const out: Partial<Article> = {};
  if ("kind" in b) out.kind = b.kind as Article["kind"];
  if ("reference" in b) out.reference = str(b.reference);
  if ("description" in b) out.description = str(b.description);
  if ("vatRate" in b) out.vatRate = b.vatRate === null ? null : b.vatRate === undefined ? undefined : Number(b.vatRate);
  if ("purchasePrice" in b) out.purchasePrice = b.purchasePrice === null ? undefined : Number(b.purchasePrice);
  if ("stock" in b) out.stock = b.stock === null ? undefined : Number(b.stock);
  return out;
}

// --- Factures reçues ------------------------------------------------------------------------------

const RECEIVED_TEMPLATES = [
  { supplier: "Fournisseur Énergie Démo", prefix: "ENR", label: "Électricité du local, octobre", ttc: 96, bankLabel: "PRLV ENERGIE DEMO" },
  { supplier: "Logiciel Exemple SaaS", prefix: "LOG", label: "Abonnement annuel, licence équipe", ttc: 240, bankLabel: "CB LOGICIEL EXEMPLE" },
  { supplier: "Papeterie Fictive", prefix: "PAP", label: "Fournitures de bureau", ttc: 58.8, bankLabel: "CB PAPETERIE FICTIVE" },
];

function received(rid: string) {
  const r = load().received.find((x) => x.id === rid);
  if (!r) throw new HttpError(404, "Facture reçue introuvable");
  return r;
}

function setReceived(r: ReceivedInvoice, status: ReceivedInvoice["status"], note?: string) {
  r.status = status;
  r.history.push({ status, at: now(), note });
}

/** La facture reçue devient le justificatif de la transaction (Abby l'ajoute, tag « Ajouté par Abby »). */
function attachReceived(r: ReceivedInvoice, t: Transaction) {
  r.txId = t.id;
  t.hasReceipt = true;
  t.receivedInvoiceId = r.id;
  t.receiptName = `Facture ${r.number} (électronique)`;
  t.counterparty = t.counterparty ?? load().contacts.find((c) => c.id === r.supplierId)?.name;
  t.ai = [...new Set([...(t.ai ?? []), "receipt" as const])];
  t.aiSource = "invoice";
}

// --- Règles métier (spec §9) -------------------------------------------------------------------

function account(accountId: string) {
  const a = load().accounts.find((x) => x.id === accountId);
  if (!a) throw new HttpError(404, "Compte introuvable");
  return a;
}

function invoice(invoiceId: string) {
  const i = load().invoices.find((x) => x.id === invoiceId);
  if (!i) throw new HttpError(404, "Facture introuvable");
  return i;
}

function transaction(txId: string) {
  const t = load().transactions.find((x) => x.id === txId);
  if (!t) throw new HttpError(404, "Transaction introuvable");
  return t;
}

function clientName(clientId: string) {
  return load().contacts.find((c) => c.id === clientId)?.name ?? "Client";
}

function pushEvent(e: Omit<InboxEvent, "id" | "createdAt" | "read" | "done">) {
  const ev: InboxEvent = { id: id("ev"), createdAt: now(), read: false, done: false, ...e };
  load().inbox.unshift(ev);
  return ev;
}

/**
 * Règle 8 : la compta (catégorie, ventilation, TVA, justificatif) d'un compte pro ou bancaire demande le plan Pro.
 * En dessous, tout reste visible en lecture seule (D-13843). Le compte manuel reste toujours utilisable.
 */
function assertCanCategorize(t: Transaction) {
  const d = load();
  if (!canDoAccounting(d.plan.tier, account(t.accountId).type)) {
    throw new HttpError(402, "Disponible avec le plan Pro : la compta de votre compte pro et de vos banques");
  }
}

const round = (n: number) => Math.round(n * 100) / 100;

function setStatus(inv: Invoice, status: InvoiceStatus) {
  inv.status = status;
  inv.history.push({ status, at: now() });
}

const TRANSITIONS: Record<string, InvoiceStatus[]> = {
  accepted: ["sent"],
  refused: ["sent"],
  payment_pending: ["accepted"],
  paid: ["accepted", "payment_pending"],
};

function assertTransition(inv: Invoice, to: InvoiceStatus) {
  if (!TRANSITIONS[to]?.includes(inv.status)) {
    throw new HttpError(409, `Transition impossible : ${inv.status} → ${to}`);
  }
}

/** Règle 3 : le compte de réception vient du RIB de la facture ; sinon, le compte manuel. */
function receivingAccount(inv: Invoice): Account {
  const d = load();
  return d.accounts.find((a) => a.id === inv.receivingAccountId) ?? account(MANUAL_ACCOUNT_ID);
}

const BANK_LABELS: [string, number, string, PaymentMethod][] = [
  ["CB MONOPRIX", -23.4, "Fournitures et petit équipement", "card"],
  ["PRLV GOOGLE WORKSPACE", -6.8, "Abonnements logiciels", "direct_debit"],
  ["CB SNCF CONNECT", -64, "Transports et déplacements", "card"],
  ["CB LE COMPTOIR FICTIF", -17.5, "Repas hors domicile", "card"],
  ["VIR CLIENT EXEMPLE", 850, "Prestations de services (BNC)", "transfer"],
  ["PRLV BOUYGUES TELECOM", -24.99, "Téléphone et internet", "direct_debit"],
  ["CB LEROY MERLIN", -46.2, "Fournitures et petit équipement", "card"],
  ["CB TAXI G7", -31, "Transports et déplacements", "card"],
  ["VIR ATELIER DEMO", 1200, "Prestations de services (BNC)", "transfer"],
  ["CB AMAZON MKTPLACE", -19.9, "Fournitures et petit équipement", "card"],
  ["VIR M MARTIN", 300, "", "transfer"],
  ["CB SUMUP *BOUTIQUE", -38, "", "card"],
];

/**
 * Règle 6 : la synchronisation crée des transactions comptabilisées. Si la compta du compte est ouverte (plan),
 * Abby les remplit seule (catégorie, TVA, fournisseur) ; ce qu'elle ne reconnaît pas reste « À catégoriser ».
 */
function syncTransactions(accountId: string, count: number) {
  const a = account(accountId);
  if (a.type === "manual") throw new HttpError(400, "Le compte en saisie manuelle ne se synchronise pas");
  const created: Transaction[] = [];
  for (let i = 0; i < count; i++) {
    const [label, amount, cat, paymentMethod] = BANK_LABELS[(load().seq + i) % BANK_LABELS.length];
    const date = new Date();
    date.setMinutes(date.getMinutes() - i * 37);
    const t: Transaction = {
      id: id("tx"),
      accountId,
      date: date.toISOString(),
      label,
      amount,
      status: "booked",
      categorySuggested: cat || undefined,
      categoryConfirmed: false,
      hasReceipt: false,
      paymentMethod,
    };
    if (canDoAccounting(load().plan.tier, a.type)) autofill(t, load());
    else delete t.categorySuggested;
    load().transactions.unshift(t);
    created.push(t);
  }
  a.lastSyncAt = now();
  return created;
}

// --- Routes ---------------------------------------------------------------------------------------

type Body = Record<string, unknown>;
type Handler = (params: Record<string, string>, body: Body) => unknown;

const routes: [string, string, Handler][] = [
  // Lecture : tout l'état d'un coup (le proto est petit).
  ["GET", "/bootstrap", () => load()],

  // Plan
  [
    "PATCH",
    "/plan",
    (_, b) => {
      const tier = (["free", "start", "pro", "business"] as PlanTier[]).includes(b.tier as PlanTier) ? (b.tier as PlanTier) : "free";
      load().plan = { tier };
      return load().plan;
    },
  ],

  // Profil
  [
    "POST",
    "/profile/complete",
    () => {
      load().profileComplete = true;
      return { ok: true };
    },
  ],

  // Comptes
  [
    "POST",
    "/accounts",
    (_, b) => {
      const d = load();
      if (b.type === "pro") {
        // Un seul compte pro, ouvrable dès Start.
        const existing = d.accounts.find((a) => a.type === "pro");
        if (existing) throw new HttpError(409, "Vous avez déjà un compte pro Abby");
        if (!canOpenProAccount(d.plan.tier)) throw new HttpError(402, `Le compte pro est disponible dès le plan ${PLAN_LABEL[upgradeFor("pro_account", d)]}`);
        const a: Account = {
          id: id("acc_pro"),
          type: "pro",
          name: "Compte pro",
          iban: "FR76 1695 8000 0199 8877 6655 432",
          createdAt: now(),
          openingBalance: 0,
          lastSyncAt: now(),
        };
        d.accounts.push(a);
        d.banking = newBanking();
        return a;
      }
      if (b.type === "bridge") {
        // N banques : une en Pro, sans limite en Business.
        if (!canConnectBank(d)) throw new HttpError(402, `Connecter ${d.accounts.some((a) => a.type === "bridge") ? "plusieurs banques" : "votre banque"} est disponible avec le plan ${PLAN_LABEL[upgradeFor("bank", d)]}`);
        const bank = String(b.bank ?? "Ma banque");
        const n = d.accounts.filter((a) => a.type === "bridge").length;
        const a: Account = {
          id: id("acc_bridge"),
          type: "bridge",
          name: bank,
          iban: `FR76 3000 4000 03${n}2 3456 7890 14${n}`,
          createdAt: now(),
          openingBalance: 1840.25,
        };
        d.accounts.push(a);
        syncTransactions(a.id, 6);
        return a;
      }
      // Règle 2 : le compte manuel existe toujours ; l'« ajouter » le rend visible dans la liste des comptes.
      const manual = account(MANUAL_ACCOUNT_ID);
      manual.enabled = true;
      return manual;
    },
  ],
  [
    "PATCH",
    "/accounts/:id",
    (p, b) => {
      // Tous les comptes se renomment librement (compte pro, banques, saisie manuelle).
      const a = account(p.id);
      if ("name" in b) {
        const name = String(b.name ?? "").trim();
        if (!name) throw new HttpError(422, "Indiquez un nom");
        if (name.length > 40) throw new HttpError(422, "40 caractères au plus");
        a.name = name;
      }
      return a;
    },
  ],
  [
    "DELETE",
    "/accounts/:id",
    (p) => {
      const a = account(p.id);
      if (a.type === "manual") throw new HttpError(403, "Le compte en saisie manuelle ne se supprime pas");
      const d = load();
      d.accounts = d.accounts.filter((x) => x.id !== a.id);
      d.transactions = d.transactions.filter((t) => t.accountId !== a.id);
      return { ok: true };
    },
  ],

  // Transactions
  [
    "POST",
    "/accounts/:id/transactions",
    (p, b) => {
      // Règle 1 : seul le compte manuel accepte un ajout.
      const a = account(p.id);
      if (a.type !== "manual") throw new HttpError(403, "Ce compte est alimenté par synchronisation bancaire");
      const amount = Math.abs(Number(b.amount));
      if (!amount) throw new HttpError(422, "Indiquez un montant");
      if (!String(b.label ?? "").trim()) throw new HttpError(422, "Indiquez un libellé");
      const t: Transaction = {
        id: id("tx"),
        accountId: a.id,
        date: String(b.date ?? now()),
        label: String(b.label).trim(),
        amount: b.direction === "out" ? -amount : amount,
        status: "booked",
        category: b.category ? String(b.category) : undefined,
        categoryConfirmed: Boolean(b.category),
        hasReceipt: Boolean(b.hasReceipt),
        receiptName: b.hasReceipt ? "justificatif.pdf" : undefined,
        paymentMethod: (b.paymentMethod as PaymentMethod) ?? "cash",
      };
      a.enabled = true;
      load().transactions.unshift(t);
      return t;
    },
  ],
  [
    "PATCH",
    "/transactions/:id",
    (p, b) => {
      const t = transaction(p.id);
      const acc = account(t.accountId);
      if (t.status === "upcoming") throw new HttpError(409, "Une transaction à venir ne se modifie pas");
      const accounting = ["category", "splits", "vatRate", "hasReceipt", "counterparty"].some((k) => k in b);
      if (accounting) assertCanCategorize(t);
      // Libellé, date, montant et moyen de paiement d'une transaction bancaire sont verrouillés.
      if (acc.type !== "manual" && ["label", "date", "amount", "paymentMethod"].some((k) => k in b)) {
        throw new HttpError(403, "Transaction verrouillée : ces informations viennent de la banque");
      }
      if ("label" in b) t.label = String(b.label);
      if ("date" in b) t.date = String(b.date);
      if ("amount" in b) t.amount = Number(b.amount);
      if ("paymentMethod" in b) t.paymentMethod = b.paymentMethod as PaymentMethod;
      // Toucher un champ rempli par Abby le fait sien : la marque « Suggérée » disparaît.
      const touched = (f: string) => (t.ai = t.ai?.filter((x) => x !== f));
      if ("counterparty" in b) {
        t.counterparty = b.counterparty ? String(b.counterparty).trim() : undefined;
        touched("counterparty");
        // Un fournisseur ou client inconnu rejoint les contacts.
        const d = load();
        if (t.counterparty && !d.contacts.some((c) => c.name === t.counterparty)) {
          d.contacts.push({ id: id("c"), name: t.counterparty, kind: t.amount > 0 ? "client" : "supplier" });
        }
      }
      if ("splits" in b || "category" in b) touched("category");
      if ("hasReceipt" in b) touched("receipt");
      // Dépôt d'un justificatif : Abby le lit et préremplit fournisseur et ventilation (sans écraser l'utilisateur).
      let prefilled = false;
      if (b.hasReceipt && !b.receiptName) {
        prefilled = readReceipt(t, { contacts: load().contacts }).prefilled;
      } else if ("hasReceipt" in b) {
        t.hasReceipt = Boolean(b.hasReceipt);
        t.receiptName = t.hasReceipt ? String(b.receiptName ?? "justificatif.pdf") : undefined;
      }
      if ("splits" in b) {
        // Ventilation : la somme des lignes doit égaler le montant (« Différence entre le montant… »).
        const splits = ((b.splits as Split[]) ?? []).filter((x) => x.category);
        if (!splits.length) throw new HttpError(422, "Choisissez une catégorie");
        if (splits.length > 1) {
          const sum = round(splits.reduce((s, x) => s + x.amount, 0));
          if (sum !== round(t.amount)) throw new HttpError(422, "Différence entre le montant de la transaction et la ventilation");
          t.splits = splits.map((x) => ({ ...x, amount: round(x.amount) }));
        } else {
          t.splits = undefined;
        }
        t.category = splits[0]?.category;
        t.vatRate = splits.length === 1 ? splits[0].vatRate : undefined;
        t.categoryConfirmed = true;
      }
      if ("category" in b) {
        t.category = String(b.category);
        t.categoryConfirmed = true;
      }
      if ("vatRate" in b) t.vatRate = b.vatRate === null ? undefined : Number(b.vatRate);
      if (!t.ai?.length) delete t.aiSource;
      // Abby retient le choix de l'utilisateur pour ce commerçant et corrige les transactions semblables qu'elle avait
      // catégorisées elle-même (jamais celles que l'utilisateur a choisies).
      let similar = 0;
      if (("splits" in b || "category" in b) && t.category && !t.splits) {
        const d = load();
        const key = labelKey(t.label);
        d.memory[key] = t.category;
        for (const o of d.transactions) {
          if (o.id === t.id || o.status !== "booked" || Math.sign(o.amount) !== Math.sign(t.amount) || labelKey(o.label) !== key) continue;
          const abbyOnly = !o.categoryConfirmed || o.ai?.includes("category");
          if (!abbyOnly || o.category === t.category || o.splits) continue;
          o.category = t.category;
          o.vatRate = t.vatRate ?? defaultVat(t.category);
          o.categoryConfirmed = true;
          o.ai = [...new Set([...(o.ai ?? []), "category" as const])];
          o.aiSource = "memory";
          similar += 1;
        }
      }
      return { ...t, prefilled, similar };
    },
  ],
  [
    "DELETE",
    "/transactions/:id",
    (p) => {
      const t = transaction(p.id);
      if (account(t.accountId).type !== "manual") throw new HttpError(403, "Une transaction bancaire ne se supprime pas");
      const d = load();
      d.transactions = d.transactions.filter((x) => x.id !== t.id);
      return { ok: true };
    },
  ],
  [
    "POST",
    "/transactions/confirm",
    (_, b) => {
      // Valide un lot de catégories posées par Abby (facultatif : elles comptent déjà dans la compta).
      const items = (b.items as { id: string; category?: string }[]) ?? [];
      const ts = items.map((i) => transaction(i.id));
      ts.forEach(assertCanCategorize);
      ts.forEach((t, i) => {
        if (items[i].category) {
          t.category = items[i].category;
          t.splits = undefined;
        }
        t.categoryConfirmed = Boolean(t.category);
        t.ai = t.ai?.filter((f) => f !== "category");
      });
      return { confirmed: ts.length };
    },
  ],

  // Profil de l'entreprise et réglages de facturation
  [
    "PATCH",
    "/company",
    (_, b) => {
      const d = load();
      d.company = { ...(d.company ?? { name: "", legalForm: "EI", status: "registered", vatRegime: "franchise" }), ...(b as Partial<Company>) };
      d.profileComplete = missingForRealBilling(d.company).length === 0;
      return d.company;
    },
  ],
  [
    "PATCH",
    "/settings",
    (_, b) => {
      const d = load();
      const prev = d.settings;
      const patch = b as Partial<BillingSettings>;
      d.settings = {
        ...prev,
        ...patch,
        numbering: { ...prev.numbering, ...(patch.numbering ?? {}) },
        mentions: { ...prev.mentions, ...(patch.mentions ?? {}) },
        theme: { ...prev.theme, ...(patch.theme ?? {}) },
        emails: { ...prev.emails, ...(patch.emails ?? {}) },
      };
      return d.settings;
    },
  ],
  [
    "POST",
    "/billing/mode",
    (_, b) => {
      // Premier choix (test ou réel) ou bascule définitive test → réel (D-2441, D-2442).
      const d = load();
      const mode = b.mode === "real" ? "real" : "test";
      if (mode === "test") {
        if (d.billingMode === "real") throw new HttpError(409, "La facturation réelle est définitive");
        d.billingMode = "test";
        // Exemples pour essayer sans rien saisir : un particulier, une organisation, deux articles.
        if (!d.contacts.some((c) => c.sample)) {
          d.contacts.push(
            { id: id("c"), name: "Jean Dupont", kind: "client", type: "particulier", email: "jean.dupont@exemple.fr", address: "1 rue de la Paix, 75002 Paris", sample: true },
            { id: id("c"), name: "Larand SARL", kind: "client", type: "entreprise", email: "compta@larand.fr", address: "40 avenue de la Gare, 59000 Lille", siret: "511 223 334 00018", sample: true },
          );
          d.articles.push(
            { id: id("art"), name: "Prestation de conseil", unitPrice: 80, unit: "heure", kind: "service", reference: "TEST-01", sample: true },
            { id: id("art"), name: "Forfait découverte", unitPrice: 150, unit: "forfait", kind: "service", reference: "TEST-02", sample: true },
          );
        }
        return { mode: d.billingMode };
      }
      const missing = missingForRealBilling(d.company);
      if (missing.length) throw new HttpError(422, `Profil incomplet : ${missing.join(", ")}`);
      // Bascule : les factures test disparaissent, les clients et articles créés restent (les exemples aussi, marqués).
      if (d.billingMode === "test") {
        d.invoices = [];
        d.transactions = d.transactions.filter((t) => !t.invoiceId);
        d.inbox = d.inbox.filter((e) => e.source !== "facturation" || e.kind === "einvoicing_setup");
      }
      if (b.numbering) d.settings.numbering = { ...d.settings.numbering, ...(b.numbering as BillingSettings["numbering"]) };
      d.billingMode = "real";
      return { mode: d.billingMode };
    },
  ],

  // Contacts
  [
    "POST",
    "/contacts",
    (_, b) => {
      const name = String(b.name ?? "").trim();
      if (!name) throw new HttpError(422, "Indiquez le nom du client");
      const c: Contact = {
        id: id("c"),
        name,
        kind: b.kind === "supplier" ? "supplier" : "client",
        type: b.type === "particulier" ? "particulier" : "entreprise",
        ...pickContact(b),
      };
      load().contacts.push(c);
      return c;
    },
  ],
  [
    "PATCH",
    "/contacts/:id",
    (p, b) => {
      const c = load().contacts.find((x) => x.id === p.id);
      if (!c) throw new HttpError(404, "Contact introuvable");
      if (b.name) c.name = String(b.name);
      if (b.type) c.type = b.type === "particulier" ? "particulier" : "entreprise";
      Object.assign(c, pickContact(b, c));
      if ("archived" in b) c.archived = Boolean(b.archived);
      return c;
    },
  ],
  [
    "DELETE",
    "/contacts/:id",
    (p) => {
      const d = load();
      if (d.invoices.some((i) => i.clientId === p.id)) throw new HttpError(409, "Ce client a des documents : archivez-le plutôt");
      d.contacts = d.contacts.filter((c) => c.id !== p.id);
      return { ok: true };
    },
  ],
  [
    "POST",
    "/contacts/import",
    (_, b) => {
      const rows = (b.rows as Partial<Contact>[]) ?? [];
      const created = rows.map((r) => {
        const c: Contact = { id: id("c"), name: String(r.name), kind: "client", type: r.type ?? "entreprise", email: r.email, address: r.address };
        load().contacts.push(c);
        return c;
      });
      return { created: created.length };
    },
  ],

  // Articles
  [
    "POST",
    "/articles",
    (_, b) => {
      const name = String(b.name ?? "").trim();
      if (!name) throw new HttpError(422, "Indiquez le nom de l’article");
      const a: Article = { id: id("art"), name, unitPrice: Number(b.unitPrice) || 0, unit: String(b.unit || "unité"), ...pickArticle(b) };
      load().articles.push(a);
      return a;
    },
  ],
  [
    "PATCH",
    "/articles/:id",
    (p, b) => {
      const a = load().articles.find((x) => x.id === p.id);
      if (!a) throw new HttpError(404, "Article introuvable");
      if (b.name) a.name = String(b.name);
      if ("unitPrice" in b) a.unitPrice = Number(b.unitPrice) || 0;
      if (b.unit) a.unit = String(b.unit);
      Object.assign(a, pickArticle(b));
      return a;
    },
  ],
  [
    "DELETE",
    "/articles/:id",
    (p) => {
      const d = load();
      d.articles = d.articles.filter((a) => a.id !== p.id);
      return { ok: true };
    },
  ],

  // Documents de vente (factures, acomptes, avoirs, devis)
  [
    "POST",
    "/invoices",
    (_, b) => {
      // Un brouillon peut être incomplet (enregistrement automatique) : seul le client est requis.
      if (!b.clientId) throw new HttpError(422, "Choisissez un client");
      const type = (b.type as SalesDocType) ?? "invoice";
      const inv: Invoice = {
        id: id(type === "quote" ? "q" : type === "credit" ? "av" : "inv"),
        type: type === "invoice" ? undefined : type,
        clientId: String(b.clientId),
        status: "draft",
        lines: [],
        amountTTC: 0,
        onlinePayment: load().settings.online.stripe === "connected" && load().settings.online.byDefault && type !== "credit" && type !== "quote",
        history: [{ status: "draft", at: now() }],
      };
      applyDraft(inv, b);
      load().invoices.unshift(inv);
      return inv;
    },
  ],
  [
    "PATCH",
    "/invoices/:id",
    (p, b) => {
      // Seul le brouillon est piloté par l'utilisateur : après l'envoi, le statut ne bouge que par les événements.
      const inv = invoice(p.id);
      if (inv.status !== "draft") throw new HttpError(409, "Seul un brouillon se modifie");
      applyDraft(inv, b);
      return inv;
    },
  ],
  [
    "DELETE",
    "/invoices/:id",
    (p) => {
      const d = load();
      const inv = invoice(p.id);
      if (inv.status !== "draft") throw new HttpError(409, "Un document finalisé ne se supprime pas : faites un avoir");
      d.invoices = d.invoices.filter((i) => i.id !== inv.id);
      return { ok: true };
    },
  ],
  [
    "POST",
    "/invoices/:id/send",
    (p, b) => {
      const inv = invoice(p.id);
      if (inv.status !== "draft") throw new HttpError(409, "Seul un brouillon peut être finalisé");
      if (!inv.lines.length || invoiceTotals(inv.lines, inv.vatRate, inv.discount).ht <= 0) throw new HttpError(422, "Ajoutez au moins une ligne");
      const d = load();
      const type = inv.type ?? "invoice";
      // Numérotation des réglages : préfixe, année, compteur sans trou (acompte et facture partagent la suite F).
      const counter = d.settings.numbering[type === "quote" ? "quote" : type === "credit" ? "credit" : "invoice"];
      inv.number = `${counter.prefix}-${new Date().getFullYear()}-${String(counter.next).padStart(3, "0")}`;
      counter.next += 1;
      inv.date = now();
      // Échéance : calculée à partir de la date d'émission quand un délai est choisi.
      if (type !== "quote" && type !== "credit" && inv.paymentTermDays !== undefined) {
        const due = new Date(inv.date);
        due.setDate(due.getDate() + inv.paymentTermDays);
        inv.dueDate = due.toISOString();
      }
      inv.refusalReason = undefined;
      inv.sentTo = Array.isArray(b.to) ? (b.to as string[]) : undefined;
      setStatus(inv, "sent");
      // Stock (Business) : une facture finalisée sort ses articles du stock, un avoir les y remet.
      if (type !== "quote") {
        for (const l of inv.lines) {
          const a = l.articleId ? d.articles.find((x) => x.id === l.articleId) : undefined;
          if (a && a.stock !== undefined) a.stock = Math.max(0, a.stock + (type === "credit" ? l.quantity : -l.quantity));
        }
      }
      // Services à la personne : la demande d'avance immédiate part à l'URSSAF, le client a 48 h pour valider.
      if (inv.immediateAdvance) {
        inv.immediateAdvance = "pending";
        inv.history[inv.history.length - 1].note = "Demande d’avance immédiate transmise à l’URSSAF";
      }
      // Un avoir qui couvre toute la facture l'annule.
      if (type === "credit" && inv.relatedId) {
        const target = d.invoices.find((i) => i.id === inv.relatedId);
        const credited = d.invoices
          .filter((i) => i.type === "credit" && i.relatedId === inv.relatedId && i.status === "sent")
          .reduce((s, i) => s + i.amountTTC, 0);
        if (target && credited >= target.amountTTC - 0.01) setStatus(target, "cancelled");
      }
      return inv;
    },
  ],
  [
    "POST",
    "/invoices/:id/resend",
    (p, b) => {
      const inv = invoice(p.id);
      inv.sentTo = Array.isArray(b.to) ? (b.to as string[]) : inv.sentTo;
      inv.history.push({ status: inv.status, at: now(), note: "Renvoyée par e-mail" });
      return inv;
    },
  ],
  [
    "POST",
    "/invoices/:id/correct",
    (p) => {
      // Règle 5 : corriger une facture refusée la remet en brouillon.
      const inv = invoice(p.id);
      if (inv.status !== "refused") throw new HttpError(409, "Seule une facture refusée se corrige");
      setStatus(inv, "draft");
      return inv;
    },
  ],
  [
    "POST",
    "/invoices/:id/duplicate",
    (p) => {
      const src = invoice(p.id);
      const copy: Invoice = {
        ...structuredClone(src),
        id: id(src.type === "quote" ? "q" : "inv"),
        type: src.type === "deposit" || src.type === "credit" ? undefined : src.type,
        number: undefined,
        date: undefined,
        dueDate: undefined,
        status: "draft",
        relatedId: undefined,
        payments: undefined,
        archived: undefined,
        sentTo: undefined,
        refusalReason: undefined,
        history: [{ status: "draft", at: now() }],
      };
      load().invoices.unshift(copy);
      return copy;
    },
  ],
  [
    "POST",
    "/invoices/:id/archive",
    (p, b) => {
      const inv = invoice(p.id);
      inv.archived = b.archived !== false;
      return inv;
    },
  ],
  [
    "POST",
    "/invoices/:id/credit",
    (p, b) => {
      // Avoir lié à une facture : total (copie des lignes) ou partiel (lignes à saisir). Reste un brouillon à finaliser.
      const src = invoice(p.id);
      if (!src.number) throw new HttpError(409, "Seul un document finalisé reçoit un avoir");
      const credit: Invoice = {
        id: id("av"),
        type: "credit",
        relatedId: src.id,
        clientId: src.clientId,
        vatRate: src.vatRate,
        discount: b.mode === "full" ? src.discount : undefined,
        lines: b.mode === "full" ? structuredClone(src.lines) : [],
        title: `Avoir sur ${src.number}`,
        status: "draft",
        amountTTC: 0,
        history: [{ status: "draft", at: now() }],
      };
      credit.amountTTC = invoiceTotals(credit.lines, credit.vatRate, credit.discount).ttc;
      load().invoices.unshift(credit);
      return credit;
    },
  ],
  [
    "POST",
    "/invoices/:id/payments",
    (p, b) => {
      // Encaissement manuel (ou rapprochement avec une transaction) ; payée quand plus rien n'est dû.
      const d = load();
      const inv = invoice(p.id);
      if (!inv.number || inv.status === "cancelled") throw new HttpError(409, "Cette facture ne s’encaisse pas");
      const amount = round(Number(b.amount));
      if (!(amount > 0)) throw new HttpError(422, "Indiquez un montant");
      const txId = b.txId ? String(b.txId) : undefined;
      const pay: Payment = { id: id("pay"), date: b.date ? String(b.date) : now(), amount, method: (b.method as PaymentMethod) ?? "transfer", txId };
      inv.payments = [...(inv.payments ?? []), pay];
      if (txId) {
        const t = transaction(txId);
        t.invoiceId = inv.id;
        t.hasReceipt = true;
        t.category = t.category ?? SALES_CATEGORY;
        t.categoryConfirmed = true;
        // La transaction à venir créée à l'acceptation n'a plus lieu d'être.
        d.transactions = d.transactions.filter((x) => !(x.invoiceId === inv.id && x.status === "upcoming"));
      }
      const due = round(inv.amountTTC - (inv.payments ?? []).reduce((s, x) => s + x.amount, 0));
      if (due <= 0.01 && inv.status !== "paid") {
        setStatus(inv, "paid");
        pushEvent({ source: "facturation", kind: "invoice_paid", refId: inv.id });
      } else {
        inv.history.push({ status: inv.status, at: now(), note: `Paiement de ${amount.toFixed(2).replace(".", ",")} € enregistré` });
      }
      return inv;
    },
  ],
  [
    "DELETE",
    "/invoices/:id/payments",
    (p) => {
      // « Marquer comme non payée » : retire les paiements et libère les transactions rapprochées.
      const d = load();
      const inv = invoice(p.id);
      (inv.payments ?? []).forEach((pay) => {
        const t = pay.txId ? d.transactions.find((x) => x.id === pay.txId) : undefined;
        if (t) t.invoiceId = undefined;
      });
      inv.payments = [];
      if (inv.status === "paid") setStatus(inv, "accepted");
      return inv;
    },
  ],
  [
    "POST",
    "/quotes/:id/status",
    (p, b) => {
      const q = invoice(p.id);
      if (q.type !== "quote" || q.status !== "sent") throw new HttpError(409, "Seul un devis envoyé change de statut");
      setStatus(q, b.status === "declined" ? "declined" : "signed");
      return q;
    },
  ],
  [
    "POST",
    "/quotes/:id/deposit",
    (p, b) => {
      // Facture d'acompte : un % ou un montant du devis, en une ligne, à finaliser.
      const q = invoice(p.id);
      if (q.type !== "quote" || q.status !== "signed") throw new HttpError(409, "Seul un devis signé reçoit un acompte");
      const ttc = q.amountTTC;
      const amountTTC = b.percent ? round((ttc * Number(b.percent)) / 100) : round(Number(b.amount));
      if (!(amountTTC > 0)) throw new HttpError(422, "Indiquez un montant d’acompte");
      const ht = q.vatRate ? round(amountTTC / (1 + q.vatRate / 100)) : amountTTC;
      const dep: Invoice = {
        id: id("inv"),
        type: "deposit",
        relatedId: q.id,
        clientId: q.clientId,
        vatRate: q.vatRate,
        paymentTermDays: 7,
        receivingAccountId: q.receivingAccountId,
        lines: [{ label: `Acompte${b.percent ? ` de ${String(b.percent).replace(".", ",")} %` : ""} sur le devis ${q.number}`, quantity: 1, unitPrice: ht }],
        status: "draft",
        amountTTC: 0,
        history: [{ status: "draft", at: now() }],
      };
      dep.amountTTC = invoiceTotals(dep.lines, dep.vatRate).ttc;
      load().invoices.unshift(dep);
      return dep;
    },
  ],
  [
    "POST",
    "/quotes/:id/invoice",
    (p) => {
      // Facture finale : les lignes du devis, moins les acomptes déjà facturés.
      const d = load();
      const q = invoice(p.id);
      if (q.type !== "quote" || q.status !== "signed") throw new HttpError(409, "Seul un devis signé se facture");
      const deposits = d.invoices.filter((i) => i.relatedId === q.id && i.type === "deposit" && i.number);
      const fin: Invoice = {
        id: id("inv"),
        relatedId: q.id,
        clientId: q.clientId,
        vatRate: q.vatRate,
        discount: q.discount,
        title: q.title,
        paymentTermDays: 30,
        receivingAccountId: q.receivingAccountId,
        lines: [
          ...structuredClone(q.lines),
          ...deposits.map((dep) => ({
            label: `Acompte ${dep.number} déjà facturé`,
            quantity: 1,
            unitPrice: -invoiceTotals(dep.lines, dep.vatRate).ht,
          })),
        ],
        status: "draft",
        amountTTC: 0,
        history: [{ status: "draft", at: now() }],
      };
      fin.amountTTC = invoiceTotals(fin.lines, fin.vatRate, fin.discount).ttc;
      d.invoices.unshift(fin);
      return fin;
    },
  ],

  // Facturation électronique : adhésion et factures reçues
  [
    "POST",
    "/einvoicing/mandate",
    (_, b) => {
      const d = load();
      if (!b.signer) throw new HttpError(422, "Indiquez le signataire");
      d.einvoicing = { ...d.einvoicing, mandate: "signed", signer: String(b.signer) };
      return d.einvoicing;
    },
  ],
  [
    "POST",
    "/einvoicing/directory",
    (_, b) => {
      const d = load();
      if (d.einvoicing.mandate !== "signed") throw new HttpError(409, "Signez d’abord le mandat");
      d.einvoicing.directory = b.choice === "postpone" ? "postponed" : "registered";
      if (d.einvoicing.directory === "registered") d.einvoicing.address = "912345678_0001";
      d.inbox.filter((e) => e.kind === "einvoicing_setup").forEach((e) => {
        e.done = true;
        e.read = true;
      });
      return d.einvoicing;
    },
  ],
  [
    "POST",
    "/received/:id/refuse",
    (p, b) => {
      const r = received(p.id);
      if (r.status !== "received") throw new HttpError(409, "Seule une facture reçue non payée se refuse");
      r.reason = String(b.reason || "Motif non précisé");
      setReceived(r, "refused", b.comment ? String(b.comment) : undefined);
      return r;
    },
  ],
  [
    "POST",
    "/received/:id/dispute",
    (p, b) => {
      const r = received(p.id);
      r.reason = String(b.reason || "Motif non précisé");
      r.correction = b.correction === "corrected_invoice" ? "corrected_invoice" : "credit";
      setReceived(r, "disputed", b.comment ? String(b.comment) : undefined);
      return r;
    },
  ],
  [
    "POST",
    "/received/:id/paid",
    (p, b) => {
      const d = load();
      const r = received(p.id);
      if (b.txId) attachReceived(r, transaction(String(b.txId)));
      setReceived(r, "paid");
      void d;
      return r;
    },
  ],
  [
    "POST",
    "/webhooks/einvoicing/receive",
    (_, b) => {
      // Une facture fournisseur arrive : Abby cherche la transaction qui la paie et la joint comme justificatif ;
      // sinon elle est rangée dans Documents › Factures reçues.
      const d = load();
      if (d.einvoicing.mandate !== "signed") throw new HttpError(409, "La réception n’est pas activée");
      const tpl = RECEIVED_TEMPLATES[(d.seq + (b.match ? 0 : 1)) % RECEIVED_TEMPLATES.length];
      let supplier = d.contacts.find((c) => c.name === tpl.supplier);
      if (!supplier) {
        supplier = { id: id("c"), name: tpl.supplier, kind: "supplier" };
        d.contacts.push(supplier);
      }
      const ttc = tpl.ttc;
      const ht = round(ttc / 1.2);
      const r: ReceivedInvoice = {
        id: id("r"),
        supplierId: supplier.id,
        number: `${tpl.prefix}-${d.seq}`,
        date: now(),
        dueDate: new Date(Date.now() + 30 * 86_400_000).toISOString(),
        amountHT: ht,
        vat: round(ttc - ht),
        amountTTC: ttc,
        status: "received",
        lines: [{ label: tpl.label, quantity: 1, unitPrice: ht }],
        history: [{ status: "received", at: now() }],
      };
      d.received.unshift(r);
      if (b.match) {
        // Démo : le paiement existe déjà sur le compte (prélèvement ou carte).
        const accountId = d.accounts.find((a) => a.type !== "manual")?.id ?? MANUAL_ACCOUNT_ID;
        const t: Transaction = {
          id: id("tx"),
          accountId,
          date: now(),
          label: tpl.bankLabel,
          amount: -ttc,
          status: "booked",
          categoryConfirmed: false,
          hasReceipt: false,
          paymentMethod: "direct_debit",
        };
        d.transactions.unshift(t);
        autofill(t, d);
        attachReceived(r, t);
        setReceived(r, "paid");
      }
      pushEvent({ source: "facturation", kind: "received_invoice", refId: r.id });
      return r;
    },
  ],
  [
    "POST",
    "/demo/platform",
    (_, b) => {
      const d = load();
      d.einvoicing.platformDown = Boolean(b.down);
      return d.einvoicing;
    },
  ],

  // Relances, récurrences, paiement en ligne, portail client
  [
    "POST",
    "/invoices/:id/remind",
    (p, b) => {
      const inv = invoice(p.id);
      inv.reminders = [...(inv.reminders ?? []), { at: now(), auto: false }];
      inv.history.push({ status: inv.status, at: now(), note: `Relance envoyée${b.to ? ` à ${(b.to as string[]).join(", ")}` : ""}` });
      return inv;
    },
  ],
  [
    "POST",
    "/recurrences",
    (_, b) => {
      const d = load();
      const src = b.invoiceId ? invoice(String(b.invoiceId)) : undefined;
      if (!src) throw new HttpError(422, "Choisissez la facture modèle");
      const r: Recurrence = {
        id: id("rec"),
        clientId: src.clientId,
        title: src.title,
        lines: structuredClone(src.lines),
        vatRate: src.vatRate,
        amountTTC: src.amountTTC,
        frequency: (b.frequency as Recurrence["frequency"]) ?? "monthly",
        nextDate: String(b.nextDate ?? now()),
        endDate: b.endDate ? String(b.endDate) : undefined,
        autoSend: b.autoSend !== false,
        status: "active",
        invoiceIds: [src.id],
        paymentTermDays: src.paymentTermDays,
        receivingAccountId: src.receivingAccountId,
      };
      src.recurrenceId = r.id;
      d.recurrences.unshift(r);
      return r;
    },
  ],
  [
    "PATCH",
    "/recurrences/:id",
    (p, b) => {
      const r = load().recurrences.find((x) => x.id === p.id);
      if (!r) throw new HttpError(404, "Récurrence introuvable");
      if (b.status) r.status = b.status as Recurrence["status"];
      if ("autoSend" in b) r.autoSend = Boolean(b.autoSend);
      if (b.frequency) r.frequency = b.frequency as Recurrence["frequency"];
      return r;
    },
  ],
  [
    "POST",
    "/jobs/recurring",
    () => {
      // Le passage du jour : chaque récurrence active arrivée à échéance crée sa facture (envoyée si demandé).
      const d = load();
      let created = 0;
      for (const r of d.recurrences.filter((x) => x.status === "active")) {
        const inv: Invoice = {
          id: id("inv"),
          clientId: r.clientId,
          title: r.title,
          lines: structuredClone(r.lines),
          vatRate: r.vatRate,
          amountTTC: r.amountTTC,
          paymentTermDays: r.paymentTermDays,
          receivingAccountId: r.receivingAccountId,
          recurrenceId: r.id,
          onlinePayment: d.settings.online.stripe === "connected" && d.settings.online.byDefault,
          status: "draft",
          history: [{ status: "draft", at: now(), note: "Créée par la récurrence" }],
        };
        d.invoices.unshift(inv);
        r.invoiceIds.push(inv.id);
        if (r.autoSend) {
          const counter = d.settings.numbering.invoice;
          inv.number = `${counter.prefix}-${new Date().getFullYear()}-${String(counter.next).padStart(3, "0")}`;
          counter.next += 1;
          inv.date = now();
          const due = new Date();
          due.setDate(due.getDate() + (inv.paymentTermDays ?? 30));
          inv.dueDate = due.toISOString();
          setStatus(inv, "sent");
        }
        const next = new Date(r.nextDate);
        if (r.frequency === "weekly") next.setDate(next.getDate() + 7);
        else next.setMonth(next.getMonth() + (r.frequency === "monthly" ? 1 : r.frequency === "quarterly" ? 3 : 12));
        r.nextDate = next.toISOString();
        if (r.endDate && next > new Date(r.endDate)) r.status = "ended";
        created += 1;
      }
      return { created };
    },
  ],
  [
    "POST",
    "/jobs/reminders",
    () => {
      // Relances automatiques : une relance par facture en retard, selon le calendrier des réglages.
      const d = load();
      if (!d.settings.reminders.enabled) return { sent: 0 };
      let sent = 0;
      for (const inv of d.invoices) {
        if (!inv.dueDate || !["sent", "accepted", "payment_pending"].includes(inv.status)) continue;
        const late = Math.floor((Date.now() - new Date(inv.dueDate).getTime()) / 86_400_000);
        const due = d.settings.reminders.offsets.filter((o) => late >= o).length;
        if (due > (inv.reminders ?? []).length) {
          inv.reminders = [...(inv.reminders ?? []), { at: now(), auto: true }];
          inv.history.push({ status: inv.status, at: now(), note: "Relance automatique envoyée" });
          sent += 1;
        }
      }
      return { sent };
    },
  ],
  [
    "POST",
    "/stripe/connect",
    (_, b) => {
      const d = load();
      d.settings.online = { stripe: b.disconnect ? "none" : "connected", byDefault: !b.disconnect };
      return d.settings.online;
    },
  ],
  [
    "POST",
    "/portal/:id/pay",
    (p) => {
      // Le client paie par carte depuis le portail (Stripe) : paiement enregistré, facture payée, événement.
      const d = load();
      const inv = invoice(p.id);
      const remaining = round(inv.amountTTC - (inv.payments ?? []).reduce((s, x) => s + x.amount, 0));
      if (remaining <= 0) throw new HttpError(409, "Cette facture est déjà payée");
      inv.payments = [...(inv.payments ?? []), { id: id("pay"), date: now(), amount: remaining, method: "card" }];
      inv.history.push({ status: inv.status, at: now(), note: "Payée en ligne par carte" });
      setStatus(inv, "paid");
      const acc = receivingAccount(inv);
      d.transactions = d.transactions.filter((x) => !(x.invoiceId === inv.id && x.status === "upcoming"));
      d.transactions.unshift({
        id: id("tx"),
        accountId: acc.id,
        date: new Date(Date.now() + 2 * 86_400_000).toISOString(),
        label: `Paiement en ligne · ${clientName(inv.clientId)} · ${inv.number}`,
        amount: remaining,
        status: "upcoming",
        category: SALES_CATEGORY,
        categoryConfirmed: true,
        hasReceipt: true,
        invoiceId: inv.id,
        paymentMethod: "card",
      });
      pushEvent({ source: "facturation", kind: "invoice_paid", refId: inv.id });
      return inv;
    },
  ],
  [
    "POST",
    "/portal/:id/sign",
    (p, b) => {
      const q = invoice(p.id);
      if (q.type !== "quote" || q.status !== "sent") throw new HttpError(409, "Ce devis ne se signe plus");
      q.signedBy = String(b.name || "Le client");
      setStatus(q, "signed");
      q.history[q.history.length - 1].note = `Signé en ligne par ${q.signedBy}`;
      pushEvent({ source: "facturation", kind: "quote_signed", refId: q.id });
      return q;
    },
  ],

  // Documents de l'utilisateur : dossiers et fichiers (les dossiers d'Abby, eux, sont calculés)
  [
    "POST",
    "/folders",
    (_, b) => {
      const name = String(b.name ?? "").trim();
      if (!name) throw new HttpError(422, "Nommez le dossier");
      const f = { id: id("uf"), name, createdAt: now() };
      load().userFolders.push(f);
      return f;
    },
  ],
  [
    "DELETE",
    "/folders/:id",
    (p) => {
      const d = load();
      d.userFolders = d.userFolders.filter((f) => f.id !== p.id);
      d.userFiles = d.userFiles.filter((f) => f.folderId !== p.id);
      return { ok: true };
    },
  ],
  [
    "POST",
    "/files",
    (_, b) => {
      // Démo : deux fichiers déposés dans le dossier ouvert (ou à la racine).
      const d = load();
      const folderId = b.folderId ? String(b.folderId) : undefined;
      const names = ["Devis fournisseur imprimante.pdf", "Photo contrat signé.jpg"];
      const created = names.map((name) => ({ id: id("f"), name, folderId, size: name.endsWith(".jpg") ? "1,8 Mo" : "96 Ko", uploadedAt: now() }));
      d.userFiles.push(...created);
      return { created: created.length };
    },
  ],
  [
    "PATCH",
    "/files/:id",
    (p, b) => {
      const f = load().userFiles.find((x) => x.id === p.id);
      if (!f) throw new HttpError(404, "Fichier introuvable");
      if ("folderId" in b) f.folderId = b.folderId ? String(b.folderId) : undefined;
      if (b.name) f.name = String(b.name);
      return f;
    },
  ],
  [
    "DELETE",
    "/files/:id",
    (p) => {
      const d = load();
      d.userFiles = d.userFiles.filter((f) => f.id !== p.id);
      return { ok: true };
    },
  ],

  // Justificatifs déposés en vrac
  [
    "POST",
    "/receipts/bulk",
    () => {
      // Démo : trois fichiers. Abby lit montant et fournisseur, et joint chacun à la dépense qui correspond ;
      // ceux qui ne correspondent à rien attendent dans « Justificatifs en attente ».
      const d = load();
      const files = [
        { name: "facture-ovh-octobre.pdf", amount: 23.99, supplier: "OVHcloud" },
        { name: "ticket-totalenergies.jpg", amount: 65.2, supplier: "TotalEnergies" },
        { name: "facture-salon-pro.pdf", amount: 149, supplier: "Salon Pro Démo" },
      ];
      let matched = 0;
      for (const f of files) {
        const t = d.transactions.find((x) => x.status === "booked" && !x.hasReceipt && Math.abs(Math.abs(x.amount) - f.amount) < 0.01);
        if (t) {
          t.hasReceipt = true;
          t.receiptName = f.name;
          t.ai = [...new Set([...(t.ai ?? []), "receipt" as const])];
          t.aiSource = t.aiSource ?? "receipt";
          matched += 1;
        } else {
          d.pendingReceipts.unshift({ id: id("rcpt"), name: f.name, uploadedAt: now(), amount: f.amount, supplier: f.supplier });
        }
      }
      return { matched, pending: files.length - matched };
    },
  ],
  [
    "POST",
    "/receipts/:id/attach",
    (p, b) => {
      const d = load();
      const r = d.pendingReceipts.find((x) => x.id === p.id);
      if (!r) throw new HttpError(404, "Justificatif introuvable");
      const t = transaction(String(b.txId));
      t.hasReceipt = true;
      t.receiptName = r.name;
      t.counterparty = t.counterparty ?? r.supplier;
      d.pendingReceipts = d.pendingReceipts.filter((x) => x.id !== r.id);
      return t;
    },
  ],
  [
    "DELETE",
    "/receipts/:id",
    (p) => {
      const d = load();
      d.pendingReceipts = d.pendingReceipts.filter((x) => x.id !== p.id);
      return { ok: true };
    },
  ],

  // Services à la personne : validation du client puis paiement par l'URSSAF (démo)
  [
    "POST",
    "/invoices/:id/sap-validate",
    (p) => {
      const d = load();
      const inv = invoice(p.id);
      if (inv.immediateAdvance !== "pending") throw new HttpError(409, "Aucune avance immédiate en attente");
      inv.immediateAdvance = "paid";
      inv.payments = [{ id: id("pay"), date: now(), amount: inv.amountTTC, method: "transfer" }];
      inv.history.push({ status: inv.status, at: now(), note: "Validée par le client, payée par l’URSSAF" });
      setStatus(inv, "paid");
      const acc = receivingAccount(inv);
      d.transactions.unshift({
        id: id("tx"),
        accountId: acc.id,
        date: now(),
        label: `VIR URSSAF AVANCE IMMEDIATE ${inv.number}`,
        amount: inv.amountTTC,
        status: "booked",
        category: SALES_CATEGORY,
        categoryConfirmed: true,
        hasReceipt: true,
        receiptName: `Facture ${inv.number}.pdf`,
        invoiceId: inv.id,
        paymentMethod: "transfer",
      });
      pushEvent({ source: "facturation", kind: "invoice_paid", refId: inv.id });
      return inv;
    },
  ],

  // Déclarations
  [
    "PATCH",
    "/tax",
    (_, b) => {
      const d = load();
      d.tax = { ...d.tax, ...(b as Partial<TaxProfile>) };
      return d.tax;
    },
  ],
  [
    "POST",
    "/declarations/:id/submit",
    (p, b) => {
      const d = load();
      const decl = d.declarations.find((x) => x.id === p.id);
      if (!decl) throw new HttpError(404, "Déclaration introuvable");
      if (decl.kind === "urssaf" && !d.tax.urssafConnected) throw new HttpError(409, "Connectez d’abord votre compte URSSAF");
      decl.status = "done";
      decl.declaredAt = now();
      decl.amount = Number(b.amount) || 0;
      decl.base = b.base === undefined ? undefined : Number(b.base);
      decl.paidBy = b.pay === "sepa" ? "sepa" : "self";
      // Paiement par prélèvement : une transaction à venir à l'échéance, déjà catégorisée.
      if (decl.paidBy === "sepa" && decl.amount > 0) {
        const acc = d.accounts.find((a) => a.type !== "manual") ?? d.accounts[0];
        d.transactions.unshift({
          id: id("tx"),
          accountId: acc.id,
          date: decl.dueDate,
          label: decl.kind === "tva" ? `PRLV DGFIP TVA ${decl.period.toUpperCase()}` : `PRLV URSSAF ${decl.period.toUpperCase()}`,
          amount: -decl.amount,
          status: "upcoming",
          category: decl.kind === "tva" ? "TVA reversée" : "Cotisations URSSAF",
          categoryConfirmed: true,
          hasReceipt: true,
          receiptName: `Déclaration ${decl.period}.pdf`,
          paymentMethod: "direct_debit",
        });
      }
      d.inbox.filter((e) => e.kind === "declaration_ready" && e.refId === decl.id).forEach((e) => {
        e.done = true;
        e.read = true;
      });
      return decl;
    },
  ],
  [
    "POST",
    "/declarations/:id/elsewhere",
    (p) => {
      const d = load();
      const decl = d.declarations.find((x) => x.id === p.id);
      if (!decl) throw new HttpError(404, "Déclaration introuvable");
      decl.status = "elsewhere";
      decl.declaredAt = now();
      return decl;
    },
  ],
  [
    "POST",
    "/jobs/declarations",
    () => {
      // Démo : la prochaine déclaration à venir devient prête (période close), avec un événement.
      const d = load();
      // Services à la personne : la déclaration NOVA du mois écoulé.
      if (d.company?.sap && !d.declarations.some((x) => x.kind === "nova" && x.status !== "done")) {
        const m = new Date();
        const start = new Date(m.getFullYear(), m.getMonth() - 1, 1);
        const end = new Date(m.getFullYear(), m.getMonth(), 0);
        d.declarations.push({
          id: id("d"),
          kind: "nova",
          period: start.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }).replace(/^./, (c) => c.toUpperCase()),
          start: start.toISOString(),
          end: end.toISOString(),
          dueDate: new Date(m.getFullYear(), m.getMonth(), 15).toISOString(),
          status: "upcoming",
        });
      }
      const next = d.declarations.filter((x) => x.status === "upcoming").sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
      if (!next) throw new HttpError(409, "Aucune déclaration à venir");
      next.status = "ready";
      pushEvent({ source: "declarations", kind: "declaration_ready", refId: next.id });
      return next;
    },
  ],

  // Boîte de réception
  [
    "PATCH",
    "/inbox/:id",
    (p, b) => {
      const ev = load().inbox.find((e) => e.id === p.id);
      if (!ev) throw new HttpError(404, "Événement introuvable");
      if ("read" in b) ev.read = Boolean(b.read);
      if ("done" in b) ev.done = Boolean(b.done);
      return ev;
    },
  ],

  // --- Webhooks : événements extérieurs (panneau de démo) ---
  [
    "POST",
    "/webhooks/einvoicing/:id/accepted",
    (p) => {
      // Règle 3 : transaction à venir sur le compte de réception + événement.
      const inv = invoice(p.id);
      assertTransition(inv, "accepted");
      setStatus(inv, "accepted");
      const acc = receivingAccount(inv);
      const due = inv.dueDate ?? new Date(Date.now() + 30 * 86400000).toISOString();
      load().transactions.unshift({
        id: id("tx"),
        accountId: acc.id,
        date: due,
        label: `Facture ${inv.number} · ${clientName(inv.clientId)}`,
        amount: inv.amountTTC,
        status: "upcoming",
        category: SALES_CATEGORY,
        categoryConfirmed: false,
        hasReceipt: true,
        invoiceId: inv.id,
      });
      pushEvent({ source: "facturation", kind: "invoice_accepted", refId: inv.id });
      return inv;
    },
  ],
  [
    "POST",
    "/webhooks/einvoicing/:id/refused",
    (p, b) => {
      const inv = invoice(p.id);
      assertTransition(inv, "refused");
      inv.refusalReason = String(b.reason || "Motif non précisé par le client.");
      setStatus(inv, "refused");
      pushEvent({ source: "facturation", kind: "invoice_refused", refId: inv.id });
      return inv;
    },
  ],
  [
    "POST",
    "/webhooks/einvoicing/:id/payment_pending",
    (p) => {
      const inv = invoice(p.id);
      assertTransition(inv, "payment_pending");
      setStatus(inv, "payment_pending");
      return inv;
    },
  ],
  [
    "POST",
    "/webhooks/einvoicing/:id/paid",
    (p) => {
      // Règle 4 : la transaction à venir passe en comptabilisée, « Ventes » confirmée, liée à la facture.
      const inv = invoice(p.id);
      assertTransition(inv, "paid");
      setStatus(inv, "paid");
      const d = load();
      let t = d.transactions.find((x) => x.invoiceId === inv.id && x.status === "upcoming");
      if (!t) {
        t = {
          id: id("tx"),
          accountId: receivingAccount(inv).id,
          date: now(),
          label: `Facture ${inv.number} · ${clientName(inv.clientId)}`,
          amount: inv.amountTTC,
          status: "booked",
          categoryConfirmed: true,
          hasReceipt: true,
          invoiceId: inv.id,
        };
        d.transactions.unshift(t);
      }
      t.status = "booked";
      t.date = now();
      t.category = SALES_CATEGORY;
      t.vatRate = defaultVat(SALES_CATEGORY);
      t.categoryConfirmed = true;
      t.hasReceipt = false;
      // Abby joint la facture comme justificatif et reconnaît le client.
      autofill(t, d);
      inv.payments = [{ id: id("pay"), date: t.date, amount: inv.amountTTC, method: "transfer", txId: t.id }];
      pushEvent({ source: "facturation", kind: "invoice_paid", refId: inv.id });
      return inv;
    },
  ],
  [
    "POST",
    "/webhooks/bank/:id/sync",
    (p, b) => {
      const created = syncTransactions(p.id, Math.min(20, Math.max(1, Number(b.count) || 3)));
      return { created: created.length };
    },
  ],
  [
    "POST",
    "/jobs/weekly-digest",
    () => {
      // Le digest regroupe les transactions qu'Abby a catégorisées, au lieu d'un événement par transaction.
      const d = load();
      const txIds = d.transactions
        .filter((t) => t.status === "booked" && t.ai?.includes("category"))
        .map((t) => t.id);
      if (!txIds.length) throw new HttpError(409, "Abby n’a catégorisé aucune transaction cette semaine");
      // Un nouveau digest remplace le précédent s'il n'a pas été traité.
      d.inbox = d.inbox.filter((e) => !(e.kind === "transactions_to_confirm" && !e.done));
      return pushEvent({ source: "comptes", kind: "transactions_to_confirm", txIds });
    },
  ],

  // Démo
  [
    "POST",
    "/demo/scenario",
    (_, b) => {
      db = buildScenario((b.id as ScenarioId) ?? "freelance");
      return { ok: true };
    },
  ],
];

function match(pattern: string, path: string) {
  const a = pattern.split("/");
  const b = path.split("/");
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(":")) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

/** Point d'entrée du « serveur » : renvoie une copie des données (l'interface ne peut pas muter la base). */
export function handle(method: string, path: string, body: Body = {}) {
  for (const [m, pattern, handler] of routes) {
    if (m !== method) continue;
    const params = match(pattern, path);
    if (!params) continue;
    const result = handler(params, body);
    if (method !== "GET") save();
    return structuredClone(result);
  }
  // Compte pro : virements, cartes, RIB (_backend/banking.ts).
  for (const [m, pattern, handler] of bankingRoutes) {
    if (m !== method) continue;
    const params = match(pattern, path);
    if (!params) continue;
    try {
      const result = handler(params, body, { db: load(), id, now, save });
      save();
      return structuredClone(result);
    } catch (e) {
      if (e instanceof BankingError) throw new HttpError(e.status, e.message, e.code, e.data);
      throw e;
    }
  }
  throw new HttpError(404, `Route inconnue : ${method} ${path}`);
}
