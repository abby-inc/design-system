import { buildScenario } from "../_data/scenarios";
import { MANUAL_ACCOUNT_ID } from "../_data/scenarios/helpers";
import { SALES_CATEGORY } from "../_data/categories";
import { autofill, defaultVat, readReceipt } from "./ai";
import { BankingError, bankingRoutes, newBanking } from "./banking";
import { canConnectBank, canDoAccounting, canOpenProAccount, PLAN_LABEL, upgradeFor } from "../_data/plans";
import { invoiceTotals } from "../_data/selectors";
import type {
  Account,
  Contact,
  Db,
  InboxEvent,
  Invoice,
  InvoiceLine,
  InvoiceStatus,
  PaymentMethod,
  PlanTier,
  ScenarioId,
  Split,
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

const STORAGE_KEY = "abby-nouvelle-nav:server-db:v8";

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
    throw new HttpError(402, "Disponible avec le plan Pro : la compta de ton compte pro et de tes banques");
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
        if (existing) throw new HttpError(409, "Tu as déjà un compte pro Abby");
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
        if (!canConnectBank(d)) throw new HttpError(402, `Connecter ${d.accounts.some((a) => a.type === "bridge") ? "plusieurs banques" : "ta banque"} est disponible avec le plan ${PLAN_LABEL[upgradeFor("bank", d)]}`);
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
        if (!name) throw new HttpError(422, "Indique un nom");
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
      if (!amount) throw new HttpError(422, "Indique un montant");
      if (!String(b.label ?? "").trim()) throw new HttpError(422, "Indique un libellé");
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
        if (!splits.length) throw new HttpError(422, "Choisis une catégorie");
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
      return { ...t, prefilled };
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

  // Contacts
  [
    "POST",
    "/contacts",
    (_, b) => {
      const name = String(b.name ?? "").trim();
      if (!name) throw new HttpError(422, "Indique le nom du client");
      const c: Contact = {
        id: id("c"),
        name,
        kind: "client",
        type: b.type === "particulier" ? "particulier" : "entreprise",
        email: b.email ? String(b.email) : undefined,
        address: b.address ? String(b.address) : undefined,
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
      if ("email" in b) c.email = b.email ? String(b.email) : undefined;
      if ("address" in b) c.address = b.address ? String(b.address) : undefined;
      return c;
    },
  ],

  // Factures
  [
    "POST",
    "/invoices",
    (_, b) => {
      // Un brouillon peut être incomplet (enregistrement automatique) : seul le client est requis.
      const lines = (b.lines as InvoiceLine[]) ?? [];
      if (!b.clientId) throw new HttpError(422, "Choisis un client");
      const vatRate = b.vatRate ? Number(b.vatRate) : undefined;
      const inv: Invoice = {
        id: id("inv"),
        clientId: String(b.clientId),
        dueDate: b.dueDate ? String(b.dueDate) : undefined,
        paymentTermDays: b.paymentTermDays === undefined ? undefined : Number(b.paymentTermDays),
        receivingAccountId: b.receivingAccountId ? String(b.receivingAccountId) : undefined,
        vatRate,
        note: b.note ? String(b.note) : undefined,
        amountTTC: invoiceTotals(lines, vatRate).ttc,
        status: "draft",
        lines,
        history: [{ status: "draft", at: now() }],
      };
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
      if (b.clientId) inv.clientId = String(b.clientId);
      if (b.lines) inv.lines = b.lines as InvoiceLine[];
      if ("vatRate" in b) inv.vatRate = b.vatRate ? Number(b.vatRate) : undefined;
      if ("paymentTermDays" in b) inv.paymentTermDays = b.paymentTermDays === null ? undefined : Number(b.paymentTermDays);
      if ("note" in b) inv.note = b.note ? String(b.note) : undefined;
      inv.amountTTC = invoiceTotals(inv.lines, inv.vatRate).ttc;
      if ("dueDate" in b) inv.dueDate = b.dueDate ? String(b.dueDate) : undefined;
      if ("receivingAccountId" in b) inv.receivingAccountId = b.receivingAccountId ? String(b.receivingAccountId) : undefined;
      return inv;
    },
  ],
  [
    "POST",
    "/invoices/:id/send",
    (p) => {
      const inv = invoice(p.id);
      if (inv.status !== "draft") throw new HttpError(409, "Seul un brouillon peut être envoyé");
      if (!inv.lines.length || invoiceTotals(inv.lines, inv.vatRate).ht <= 0) throw new HttpError(422, "Ajoute au moins une ligne");
      const d = load();
      const year = new Date().getFullYear();
      const last = Math.max(
        0,
        ...d.invoices
          .filter((i) => i.number?.startsWith(`F-${year}-`))
          .map((i) => Number(i.number!.split("-")[2])),
      );
      inv.number = `F-${year}-${String(last + 1).padStart(3, "0")}`;
      inv.date = now();
      // Échéance : calculée à partir de la date d'émission quand un délai est choisi.
      if (inv.paymentTermDays !== undefined) {
        const due = new Date(inv.date);
        due.setDate(due.getDate() + inv.paymentTermDays);
        inv.dueDate = due.toISOString();
      }
      inv.refusalReason = undefined;
      setStatus(inv, "sent");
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
