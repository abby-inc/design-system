import type { Db, Invoice, InvoiceStatus, ReceivedInvoice, ScenarioId, Transaction } from "../types";
import { daysFrom, emptyDb, MANUAL_ACCOUNT_ID, on, tx } from "./helpers";
import { autofill } from "../../_backend/ai";
import { seedBanking } from "../../_backend/banking";
import { canDoAccounting } from "../plans";

// Jeux de données de départ (spec §6). Données réalistes mais explicitement fictives.

export const SCENARIOS: { id: ScenarioId; label: string; description: string }[] = [
  { id: "nouvel", label: "Nouvel utilisateur", description: "Compte manuel vide, aucune facture, Free" },
  { id: "freelance", label: "Freelance avec compte pro", description: "Compte pro, 30 transactions, 14 factures dont 2 en retard, Pro" },
  { id: "commercant", label: "Commerçant en saisie manuelle", description: "20 transactions manuelles, 2 factures, Free" },
  { id: "multi", label: "Multi-comptes", description: "Compte pro, 2 banques, saisie manuelle, Business" },
  { id: "test", label: "Facturation en mode test", description: "Première facture faite en mode test, Free" },
];

export function buildScenario(id: ScenarioId): Db {
  const db = id === "freelance" ? freelance() : id === "commercant" ? commercant() : id === "multi" ? multi() : id === "test" ? modeTest() : nouvel();
  // Compte pro déjà utilisé : bénéficiaires, virements, carte virtuelle.
  if (db.accounts.some((a) => a.type === "pro")) db.banking = seedBanking();
  return withAi(db);
}

/** Abby a déjà fait son travail sur les comptes synchronisés (si le plan ouvre leur compta). */
function withAi(db: Db): Db {
  db.transactions.forEach((t) => {
    const type = db.accounts.find((a) => a.id === t.accountId)?.type ?? "manual";
    if (type !== "manual" && canDoAccounting(db.plan.tier, type)) autofill(t, db);
    else delete t.categorySuggested;
  });
  return db;
}

function history(...steps: [InvoiceStatus, string][]) {
  return steps.map(([status, at]) => ({ status, at }));
}

/** Les factures payées des jeux de données reçoivent leur paiement, rapproché du virement quand il existe. */
function withPayments(db: Db) {
  db.invoices
    .filter((i) => i.status === "paid")
    .forEach((i) => {
      const tx = db.transactions.find((t) => t.invoiceId === i.id && t.status === "booked");
      const at = [...i.history].reverse().find((h) => h.status === "paid")?.at ?? i.date ?? new Date().toISOString();
      i.payments = [{ id: `pay_${i.id}`, date: tx?.date ?? at, amount: i.amountTTC, method: "transfer", txId: tx?.id }];
    });
}

function nouvel(): Db {
  const db = emptyDb("nouvel");
  db.inbox = [
    { id: "ev_profil", createdAt: daysFrom(0, 8), source: "profil", kind: "profile_incomplete", read: false, done: false },
    { id: "ev_einv", createdAt: daysFrom(0, 7), source: "facturation", kind: "einvoicing_setup", read: false, done: false },
    { id: "ev_start", createdAt: daysFrom(0, 9), source: "profil", kind: "getting_started", read: false, done: false },
  ];
  return db;
}

/** Onboarding facturation : l'utilisateur a choisi le mode test et fait sa première facture (fictive). */
function modeTest(): Db {
  const db = nouvel();
  db.scenario = "test";
  db.billingMode = "test";
  // Profil incomplet : pas de SIRET ni d'adresse, le passage en réel le demandera.
  db.company = { name: "Camille Martin", legalForm: "EI", status: "registered", vatRegime: "franchise" };
  db.settings.customized = true;
  db.settings.numbering.invoice.next = 2;
  db.contacts = [{ id: "c_dupont", name: "Jean Dupont", kind: "client", type: "particulier", email: "jean.dupont@exemple.fr", address: "1 rue de la Paix, 75000 Paris", sample: true }];
  db.articles = [{ id: "art1", name: "Séance de coaching", unitPrice: 35, unit: "séance", sample: true }];
  db.invoices = [
    {
      id: "inv_test_1", number: "F-2026-001", clientId: "c_dupont", date: daysFrom(-1), dueDate: daysFrom(29),
      amountTTC: 35, status: "sent", lines: [{ label: "Séance de coaching", quantity: 1, unitPrice: 35 }],
      history: history(["draft", daysFrom(-1, 9)], ["sent", daysFrom(-1)]),
    },
  ];
  return db;
}

const CAMILLE = {
  name: "Camille Martin EI",
  legalForm: "EI" as const,
  status: "registered" as const,
  siret: "912 345 678 00017",
  address: "12 rue de l’Exemple, 69001 Lyon",
  email: "camille@exemple.fr",
  activity: "Développement web",
  naf: "62.01Z",
};

function freelance(): Db {
  const db = emptyDb("freelance");
  db.billingMode = "real";
  db.profileComplete = true;
  db.company = { ...CAMILLE, vatRegime: "reel", vatNumber: "FR 12 912345678" };
  db.settings.customized = true;
  db.settings.numbering.invoice.next = 37;
  db.settings.numbering.quote.next = 17;
  db.settings.numbering.credit.next = 3;
  db.settings.reminders.enabled = true;
  db.settings.online = { stripe: "connected", byDefault: true };
  db.tax = { ...db.tax, urssafConnected: true, sepaMandate: true };
  db.declarations = [
    { id: "d_urs_10", kind: "urssaf", period: "Octobre 2026", start: on(2026, 10, 1), end: on(2026, 10, 31), dueDate: on(2026, 11, 30), status: "ready" },
    { id: "d_urs_09", kind: "urssaf", period: "Septembre 2026", start: on(2026, 9, 1), end: on(2026, 9, 30), dueDate: on(2026, 10, 31), status: "done", base: 1980, amount: 487, declaredAt: on(2026, 10, 12), paidBy: "sepa" },
    { id: "d_urs_08", kind: "urssaf", period: "Août 2026", start: on(2026, 8, 1), end: on(2026, 8, 31), dueDate: on(2026, 9, 30), status: "done", base: 2080, amount: 512, declaredAt: on(2026, 9, 8), paidBy: "sepa" },
    { id: "d_tva_t4", kind: "tva", period: "T4 2026", start: on(2026, 10, 1), end: on(2026, 12, 31), dueDate: on(2027, 1, 24), status: "upcoming" },
    { id: "d_tva_t3", kind: "tva", period: "T3 2026", start: on(2026, 7, 1), end: on(2026, 9, 30), dueDate: on(2026, 10, 24), status: "done", amount: 1144, declaredAt: on(2026, 10, 18), paidBy: "sepa" },
    { id: "d_ir_2026", kind: "ir", period: "Revenus 2026", start: on(2026, 1, 1), end: on(2026, 12, 31), dueDate: on(2027, 5, 31), status: "upcoming" },
  ];
  const PRO = "acc_pro";
  db.plan = { tier: "pro" };
  db.accounts.push({
    id: PRO,
    type: "pro",
    name: "Compte pro",
    iban: "FR76 1695 8000 0112 3456 7890 123",
    createdAt: on(2025, 9, 1),
    openingBalance: 3200,
    lastSyncAt: daysFrom(0, 9),
  });

  db.contacts = [
    { id: "c_atelier", name: "Atelier Démo", kind: "client", type: "entreprise", email: "compta@atelier-demo.fr", address: "12 rue des Ateliers, 69002 Lyon" },
    { id: "c_cafe", name: "Café Fictif", kind: "client", type: "entreprise", email: "bonjour@cafe-fictif.fr", address: "4 place du Marché, 33000 Bordeaux" },
    { id: "c_studio", name: "Studio Exemple", kind: "client", type: "entreprise", email: "admin@studio-exemple.fr", address: "88 boulevard Voltaire, 75011 Paris" },
    // Sans adresse : la facture le signale avant la finalisation.
    { id: "c_librairie", name: "Librairie Imaginaire", kind: "client", type: "entreprise", email: "achats@librairie-imaginaire.fr" },
    { id: "c_coworking", name: "Coworking Fictif", kind: "supplier" },
    { id: "c_imprimerie", name: "Imprimerie Exemple", kind: "supplier" },
  ];

  const suggested = (label: string, amount: number, day: number, cat: string, receipt = false): Transaction =>
    tx(PRO, daysFrom(-day, 9 + (day % 8)), label, amount, {
      categorySuggested: cat,
      categoryConfirmed: false,
      hasReceipt: receipt,
    });
  const noReceipt = (label: string, amount: number, day: number, cat: string) =>
    tx(PRO, daysFrom(-day), label, amount, { category: cat, hasReceipt: false });
  const ok = (label: string, amount: number, date: string, cat: string, extra: Partial<Transaction> = {}) =>
    tx(PRO, date, label, amount, { category: cat, ...extra });

  const toConfirm = [
    suggested("CB AMAZON MKTPLACE", -34.9, 1, "Fournitures et petit équipement"),
    suggested("PRLV ADOBE SYSTEMS", -59.99, 1, "Abonnements logiciels", true),
    suggested("CB SNCF CONNECT", -87, 2, "Transports et déplacements"),
    suggested("CB LE BISTROT FICTIF", -24.5, 2, "Repas hors domicile"),
    suggested("PRLV FREE MOBILE", -19.99, 3, "Téléphone et internet", true),
    suggested("VIR STUDIO EXEMPLE ACOMPTE", 600, 3, "Prestations de services (BNC)", true),
    suggested("CB NOTION LABS", -10, 4, "Abonnements logiciels", true),
    suggested("CB UBER TRIP", -18.4, 5, "Transports et déplacements"),
  ];
  const missing = [
    noReceipt("CB FNAC PARIS", -129, 9, "Fournitures et petit équipement"),
    noReceipt("CB HOTEL DEMO LYON", -142, 16, "Transports et déplacements"),
    noReceipt("CB TOTALENERGIES", -65.2, 23, "Transports et déplacements"),
    noReceipt("CB BOULANGERIE IMAGINAIRE", -12.4, 30, "Repas hors domicile"),
    noReceipt("CB OVH CLOUD", -23.99, 38, "Abonnements logiciels"),
  ];
  const paidTx = ok("VIR ATELIER DEMO F-2026-031", 2400, daysFrom(-12), "Prestations de services (BNC)", { invoiceId: "inv_031", hasReceipt: false });
  const rest = [
    paidTx,
    ok("PRLV COWORKING FICTIF", -350, daysFrom(-6), "Loyer et charges"),
    ok("PRLV COWORKING FICTIF", -350, daysFrom(-37), "Loyer et charges"),
    ok("PRLV COWORKING FICTIF", -350, daysFrom(-67), "Loyer et charges"),
    ok("PRLV URSSAF", -486, daysFrom(-36), "Cotisations URSSAF"),
    ok("VIR CAFE FICTIF F-2026-030", 720, daysFrom(-16), "Prestations de services (BNC)", { invoiceId: "inv_030" }),
    ok("VIR ATELIER DEMO F-2026-028", 2000, daysFrom(-21), "Prestations de services (BNC)", { invoiceId: "inv_028" }),
    ok("VIR CAFE FICTIF F-2026-027", 1450, daysFrom(-44), "Prestations de services (BNC)", { invoiceId: "inv_027" }),
    ok("VIR LIBRAIRIE IMAGINAIRE F-2026-025", 980, daysFrom(-58), "Prestations de services (BNC)", { invoiceId: "inv_025" }),
    ok("CB IMPRIMERIE EXEMPLE", -84, daysFrom(-61), "Fournitures et petit équipement"),
    ok("FRAIS TENUE DE COMPTE", -9, daysFrom(-36), "Frais bancaires"),
    ok("VIR ATELIER DEMO F-2026-019", 3200, on(2026, 6, 12), "Prestations de services (BNC)", { invoiceId: "inv_019" }),
    ok("PRLV URSSAF", -512, on(2026, 7, 5), "Cotisations URSSAF"),
    ok("VIR STUDIO EXEMPLE F-2026-012", 1800, on(2026, 3, 20), "Prestations de services (BNC)", { invoiceId: "inv_012" }),
    // Fin 2025, pour les documents de l'année dernière.
    ok("VIR ATELIER DEMO F-2025-041", 2100, on(2025, 11, 14), "Prestations de services (BNC)"),
    ok("VIR CAFE FICTIF F-2025-044", 1500, on(2025, 12, 9), "Prestations de services (BNC)"),
    ok("PRLV COWORKING FICTIF", -350, on(2025, 12, 5), "Loyer et charges"),
    ok("PRLV ADOBE SYSTEMS", -59.99, on(2025, 12, 2), "Abonnements logiciels"),
  ];
  const upcoming: Transaction[] = [
    tx(PRO, daysFrom(14), "Facture F-2026-033 · Studio Exemple", 1800, {
      status: "upcoming",
      category: "Prestations de services (BNC)",
      invoiceId: "inv_033",
      hasReceipt: true,
    }),
    tx(PRO, daysFrom(3), "Facture F-2026-032 · Café Fictif", 960, {
      status: "upcoming",
      category: "Prestations de services (BNC)",
      invoiceId: "inv_032",
      hasReceipt: true,
    }),
  ];
  const unknown = [
    tx(PRO, daysFrom(-2, 16), "VIR M DUPONT", 250, { categoryConfirmed: false, hasReceipt: false }),
    tx(PRO, daysFrom(-3, 12), "CB SUMUP *ETAL", -42, { categoryConfirmed: false, hasReceipt: false }),
    tx(PRO, daysFrom(-8, 9), "PRLV GOCARDLESS 8842", -29, { categoryConfirmed: false, hasReceipt: false }),
  ];
  db.transactions = enrich([...upcoming, ...unknown, ...toConfirm, ...missing, ...rest]);
  // Une transaction ventilée : achat Amazon partagé entre fournitures et logiciel.
  const amazon = db.transactions.find((t) => t.label === "CB FNAC PARIS");
  if (amazon) {
    amazon.splits = [
      { category: "Fournitures et petit équipement", amount: -79, vatRate: 20 },
      { category: "Abonnements logiciels", amount: -50, vatRate: 20 },
    ];
    amazon.ai = ["category"];
  }

  // Les lignes des jeux de données sont écrites en TTC (plus lisible) ; on les stocke en HT, TVA 20 %.
  const inv = (i: Omit<Invoice, "receivingAccountId"> & { receivingAccountId?: string }): Invoice => ({
    receivingAccountId: PRO,
    vatRate: 20,
    paymentTermDays: 30,
    ...i,
    lines: i.lines.map((l) => ({ ...l, unitPrice: Math.round((l.unitPrice / 1.2) * 100) / 100 })),
  });
  db.invoices = [
    inv({
      id: "inv_031", number: "F-2026-031", clientId: "c_atelier", date: daysFrom(-40), dueDate: daysFrom(-10),
      amountTTC: 2400, status: "paid",
      lines: [{ label: "Journée de développement", quantity: 4, unitPrice: 600 }],
      history: history(["draft", daysFrom(-41)], ["sent", daysFrom(-40)], ["accepted", daysFrom(-38)], ["payment_pending", daysFrom(-14)], ["paid", daysFrom(-12)]),
    }),
    inv({
      id: "inv_032", number: "F-2026-032", clientId: "c_cafe", date: daysFrom(-27), dueDate: daysFrom(3),
      amountTTC: 960, status: "payment_pending",
      lines: [{ label: "Atelier de conception", quantity: 2, unitPrice: 480 }],
      history: history(["draft", daysFrom(-28)], ["sent", daysFrom(-27)], ["accepted", daysFrom(-25)], ["payment_pending", daysFrom(-1)]),
    }),
    inv({
      id: "inv_033", number: "F-2026-033", clientId: "c_studio", date: daysFrom(-5), dueDate: daysFrom(14),
      amountTTC: 1800, status: "accepted",
      lines: [{ label: "Journée de développement", quantity: 3, unitPrice: 600 }],
      history: history(["draft", daysFrom(-6)], ["sent", daysFrom(-5)], ["accepted", daysFrom(0, 8)]),
    }),
    inv({
      id: "inv_034", number: "F-2026-034", clientId: "c_librairie", date: daysFrom(-4), dueDate: daysFrom(26),
      amountTTC: 650, status: "refused",
      refusalReason: "Le numéro de bon de commande BC-118 n’apparaît pas sur la facture.",
      lines: [{ label: "Maintenance mensuelle", quantity: 1, unitPrice: 650 }],
      history: history(["draft", daysFrom(-5)], ["sent", daysFrom(-4)], ["refused", daysFrom(-2)]),
    }),
    inv({
      id: "inv_035", number: "F-2026-035", clientId: "c_atelier", date: daysFrom(-1), dueDate: daysFrom(29),
      amountTTC: 1450, status: "sent",
      lines: [{ label: "Atelier de conception", quantity: 1, unitPrice: 450 }, { label: "Journée de développement", quantity: 1, unitPrice: 1000 }],
      history: history(["draft", daysFrom(-2)], ["sent", daysFrom(-1)]),
    }),
    inv({
      id: "inv_draft_1", clientId: "c_cafe", amountTTC: 300, status: "draft",
      lines: [{ label: "Maintenance mensuelle", quantity: 2, unitPrice: 150 }],
      history: history(["draft", daysFrom(0, 7)]),
    }),
    // Historique : factures payées (leurs virements sont dans les transactions) et deux en retard.
    inv({
      id: "inv_030", number: "F-2026-030", clientId: "c_cafe", date: daysFrom(-45), dueDate: daysFrom(-15),
      amountTTC: 720, status: "paid",
      lines: [{ label: "Maintenance mensuelle", quantity: 4, unitPrice: 180 }],
      history: history(["draft", daysFrom(-46)], ["sent", daysFrom(-45)], ["accepted", daysFrom(-44)], ["paid", daysFrom(-16)]),
    }),
    inv({
      id: "inv_029", number: "F-2026-029", clientId: "c_librairie", date: daysFrom(-36), dueDate: daysFrom(-6),
      amountTTC: 450, status: "sent",
      lines: [{ label: "Atelier de conception", quantity: 1, unitPrice: 450 }],
      history: history(["draft", daysFrom(-37)], ["sent", daysFrom(-36)]),
    }),
    inv({
      id: "inv_028", number: "F-2026-028", clientId: "c_atelier", date: daysFrom(-50), dueDate: daysFrom(-20),
      amountTTC: 2000, status: "paid",
      lines: [{ label: "Journée de développement", quantity: 2, unitPrice: 600 }, { label: "Forfait mise en production", quantity: 1, unitPrice: 800 }],
      history: history(["draft", daysFrom(-51)], ["sent", daysFrom(-50)], ["accepted", daysFrom(-49)], ["paid", daysFrom(-21)]),
    }),
    inv({
      id: "inv_027", number: "F-2026-027", clientId: "c_cafe", date: daysFrom(-74), dueDate: daysFrom(-44),
      amountTTC: 1450, status: "paid",
      lines: [{ label: "Atelier de conception", quantity: 1, unitPrice: 450 }, { label: "Journée de développement", quantity: 1, unitPrice: 1000 }],
      history: history(["draft", daysFrom(-75)], ["sent", daysFrom(-74)], ["accepted", daysFrom(-72)], ["paid", daysFrom(-44)]),
    }),
    inv({
      id: "inv_026", number: "F-2026-026", clientId: "c_studio", date: daysFrom(-55), dueDate: daysFrom(-25),
      amountTTC: 1200, status: "accepted",
      lines: [{ label: "Journée de développement", quantity: 2, unitPrice: 600 }],
      history: history(["draft", daysFrom(-56)], ["sent", daysFrom(-55)], ["accepted", daysFrom(-53)]),
    }),
    inv({
      id: "inv_025", number: "F-2026-025", clientId: "c_librairie", date: daysFrom(-88), dueDate: daysFrom(-58),
      amountTTC: 980, status: "paid",
      lines: [{ label: "Maintenance annuelle", quantity: 1, unitPrice: 980 }],
      history: history(["draft", daysFrom(-89)], ["sent", daysFrom(-88)], ["accepted", daysFrom(-86)], ["paid", daysFrom(-58)]),
    }),
    inv({
      id: "inv_019", number: "F-2026-019", clientId: "c_atelier", date: on(2026, 5, 13), dueDate: on(2026, 6, 12),
      amountTTC: 3200, status: "paid",
      lines: [{ label: "Journée de développement", quantity: 4, unitPrice: 600 }, { label: "Forfait mise en production", quantity: 1, unitPrice: 800 }],
      history: history(["draft", on(2026, 5, 12)], ["sent", on(2026, 5, 13)], ["accepted", on(2026, 5, 14)], ["paid", on(2026, 6, 12)]),
    }),
    inv({
      id: "inv_012", number: "F-2026-012", clientId: "c_studio", date: on(2026, 2, 18), dueDate: on(2026, 3, 20),
      amountTTC: 1800, status: "paid",
      lines: [{ label: "Journée de développement", quantity: 3, unitPrice: 600 }],
      history: history(["draft", on(2026, 2, 17)], ["sent", on(2026, 2, 18)], ["accepted", on(2026, 2, 19)], ["paid", on(2026, 3, 20)]),
    }),
  ];

  // Devis, acompte et avoir : même modèle que les factures (type), mêmes lignes saisies en TTC puis passées en HT.
  db.invoices.push(
    inv({
      id: "q12", type: "quote", number: "D-2026-012", clientId: "c_studio", date: daysFrom(-20), validityDays: 30,
      amountTTC: 1800, status: "signed",
      lines: [{ label: "Journée de développement", quantity: 3, unitPrice: 600, unit: "jour" }],
      history: history(["draft", daysFrom(-21)], ["sent", daysFrom(-20)], ["signed", daysFrom(-8)]),
    }),
    inv({
      id: "q13", type: "quote", number: "D-2026-013", clientId: "c_cafe", date: daysFrom(-32), validityDays: 30,
      amountTTC: 960, status: "signed",
      lines: [{ label: "Atelier de conception", quantity: 2, unitPrice: 480, unit: "demi-journée" }],
      history: history(["draft", daysFrom(-33)], ["sent", daysFrom(-32)], ["signed", daysFrom(-29)]),
    }),
    inv({
      id: "q14", type: "quote", number: "D-2026-014", clientId: "c_librairie", date: daysFrom(-3), validityDays: 30,
      amountTTC: 1200, status: "sent",
      lines: [{ label: "Journée de développement", quantity: 2, unitPrice: 600, unit: "jour" }],
      history: history(["draft", daysFrom(-4)], ["sent", daysFrom(-3)]),
    }),
    inv({
      id: "q16", type: "quote", number: "D-2026-016", clientId: "c_atelier", date: daysFrom(-15), validityDays: 30,
      title: "Refonte du site vitrine", amountTTC: 6000, status: "signed",
      lines: [
        { label: "Ateliers de cadrage", quantity: 2, unitPrice: 450, unit: "demi-journée" },
        { label: "Journée de développement", quantity: 7, unitPrice: 600, unit: "jour" },
        { label: "Forfait mise en production", quantity: 1, unitPrice: 900 },
      ],
      history: history(["draft", daysFrom(-16)], ["sent", daysFrom(-15)], ["signed", daysFrom(-11)]),
    }),
    inv({
      id: "dep_q16", type: "deposit", relatedId: "q16", number: "F-2026-036", clientId: "c_atelier", date: daysFrom(0, 8),
      dueDate: daysFrom(7), paymentTermDays: 7, amountTTC: 1800, status: "sent",
      lines: [{ label: "Acompte de 30 % sur le devis D-2026-016", quantity: 1, unitPrice: 1800 }],
      history: history(["draft", daysFrom(0, 7)], ["sent", daysFrom(0, 8)]),
    }),
    inv({
      id: "q15", type: "quote", clientId: "c_atelier", validityDays: 30, amountTTC: 2400, status: "draft",
      lines: [{ label: "Journée de développement", quantity: 4, unitPrice: 600, unit: "jour" }],
      history: history(["draft", daysFrom(0, 9)]),
    }),
    inv({
      id: "a2", type: "credit", relatedId: "inv_019", number: "A-2026-002", clientId: "c_atelier", date: on(2026, 6, 20),
      amountTTC: 200, status: "sent",
      lines: [{ label: "Geste commercial sur F-2026-019", quantity: 1, unitPrice: 200 }],
      history: history(["draft", on(2026, 6, 20)], ["sent", on(2026, 6, 20)]),
    }),
  );
  db.invoices.find((i) => i.id === "inv_033")!.relatedId = "q12";
  for (const id of ["inv_035", "inv_029", "inv_026"]) db.invoices.find((i) => i.id === id)!.onlinePayment = true;
  db.invoices.find((i) => i.id === "inv_029")!.reminders = [{ at: daysFrom(-3), auto: true }];
  // Une facture récurrente : la maintenance mensuelle du Café Fictif (les factures 030 et suivantes en viennent).
  db.recurrences = [
    {
      id: "rec_cafe", clientId: "c_cafe", title: "Maintenance mensuelle", vatRate: 20, amountTTC: 180,
      lines: [{ label: "Maintenance mensuelle", quantity: 1, unitPrice: 150, unit: "mois" }],
      frequency: "monthly", nextDate: daysFrom(2), autoSend: true, status: "active", invoiceIds: [], paymentTermDays: 15, receivingAccountId: PRO,
    },
  ];
  db.invoices.find((i) => i.id === "inv_032")!.relatedId = "q13";

  db.articles = [
    { id: "art1", name: "Journée de développement", unitPrice: 500, unit: "jour", kind: "service", reference: "DEV-J" },
    { id: "art2", name: "Atelier de conception", unitPrice: 375, unit: "demi-journée", kind: "service", reference: "ATL-DJ" },
    { id: "art3", name: "Maintenance mensuelle", unitPrice: 125, unit: "mois", kind: "service", reference: "MAINT-M" },
    { id: "art4", name: "Forfait mise en production", unitPrice: 750, unit: "forfait", kind: "service", reference: "PROD" },
  ];
  withPayments(db);

  // Facturation électronique activée : trois factures fournisseurs reçues, dont deux déjà jointes à leur paiement.
  db.einvoicing = { mandate: "signed", directory: "registered", address: "912345678_0001", signer: "Camille Martin" };
  db.contacts.push({ id: "c_hebergeur", name: "Hébergeur Exemple", kind: "supplier", email: "factures@hebergeur-exemple.fr" });
  const recv = (r: Omit<ReceivedInvoice, "history" | "amountHT" | "vat"> & { vatRate?: number }) => {
    const rate = r.vatRate ?? 20;
    const ht = Math.round((r.amountTTC / (1 + rate / 100)) * 100) / 100;
    return { ...r, amountHT: ht, vat: Math.round((r.amountTTC - ht) * 100) / 100, history: [{ status: "received" as const, at: r.date }] };
  };
  const coworking = db.transactions.find((t) => t.label === "PRLV COWORKING FICTIF" && t.date === daysFrom(-6));
  const imprimerie = db.transactions.find((t) => t.label === "CB IMPRIMERIE EXEMPLE");
  db.received = [
    recv({
      id: "r_cow", supplierId: "c_coworking", number: "CW-2026-1108", date: daysFrom(-8), dueDate: daysFrom(-6), amountTTC: 350, status: "paid",
      lines: [{ label: "Poste nomade, novembre", quantity: 1, unitPrice: 291.67 }], txId: coworking?.id,
    }),
    recv({
      id: "r_imp", supplierId: "c_imprimerie", number: "IE-4471", date: daysFrom(-62), amountTTC: 84, status: "paid",
      lines: [{ label: "Cartes de visite (500 ex.)", quantity: 1, unitPrice: 70 }], txId: imprimerie?.id,
    }),
    recv({
      id: "r_heb", supplierId: "c_hebergeur", number: "HEB-88213", date: daysFrom(-2), dueDate: daysFrom(28), amountTTC: 120, status: "received",
      lines: [{ label: "Hébergement annuel, offre Pro", quantity: 1, unitPrice: 100 }],
    }),
  ];
  for (const r of db.received) {
    const t = db.transactions.find((x) => x.id === r.txId);
    if (t) {
      t.hasReceipt = true;
      t.receivedInvoiceId = r.id;
      t.receiptName = `Facture ${r.number} (électronique)`;
    }
  }

  db.inbox = [
    { id: "ev_recv", createdAt: daysFrom(-2, 9), source: "facturation", kind: "received_invoice", refId: "r_heb", read: false, done: false },
    { id: "ev_decl", createdAt: daysFrom(-1, 8), source: "declarations", kind: "declaration_ready", refId: "d_urs_10", read: false, done: false },
    { id: "ev_acc", createdAt: daysFrom(0, 8), source: "facturation", kind: "invoice_accepted", refId: "inv_033", read: false, done: false },
    { id: "ev_digest", createdAt: daysFrom(-1, 7), source: "comptes", kind: "transactions_to_confirm", txIds: toConfirm.map((t) => t.id), read: false, done: false },
    { id: "ev_ref", createdAt: daysFrom(-2, 15), source: "facturation", kind: "invoice_refused", refId: "inv_034", read: false, done: false },
    { id: "ev_rec", createdAt: daysFrom(-4, 7), source: "comptes", kind: "receipts_missing", txIds: missing.map((t) => t.id), read: true, done: false },
    { id: "ev_paid", createdAt: daysFrom(-12, 11), source: "facturation", kind: "invoice_paid", refId: "inv_031", read: true, done: true },
    { id: "ev_profil", createdAt: daysFrom(-20, 9), source: "profil", kind: "profile_incomplete", read: true, done: false },
  ];

  // Documents de l'utilisateur, à côté des dossiers gérés par Abby.
  db.userFolders = [{ id: "uf_contrats", name: "Contrats clients", createdAt: on(2026, 3, 2) }];
  db.userFiles = [
    { id: "f_kbis", name: "Extrait Kbis 2026.pdf", size: "212 Ko", uploadedAt: on(2026, 1, 15) },
    { id: "f_rcpro", name: "Attestation RC Pro 2026.pdf", size: "540 Ko", uploadedAt: on(2026, 1, 20) },
    { id: "f_c1", name: "Contrat cadre Atelier Démo.pdf", folderId: "uf_contrats", size: "1,2 Mo", uploadedAt: on(2026, 3, 2) },
    { id: "f_c2", name: "Bon de commande Studio Exemple.pdf", folderId: "uf_contrats", size: "380 Ko", uploadedAt: on(2026, 10, 9) },
  ];
  db.documents = [
    { id: "doc_rec_2026", kind: "livre_recettes", period: "2026" },
    { id: "doc_ach_2026", kind: "livre_achats", period: "2026" },
    { id: "doc_tva_t3", kind: "tva", period: "T3 2026" },
    { id: "doc_att_2026", kind: "attestation", period: "2026" },
    { id: "doc_rec_2025", kind: "livre_recettes", period: "2025" },
    { id: "doc_ach_2025", kind: "livre_achats", period: "2025" },
    { id: "doc_recap_2025", kind: "recap_annuel", period: "2025" },
    { id: "doc_cr_2026", kind: "compte_resultat", period: "2026" },
  ];
  return db;
}

/** Moyen de paiement déduit du libellé bancaire, TVA par défaut sur les catégories qui en ont. */
function enrich(list: Transaction[]): Transaction[] {
  const NO_VAT = ["Cotisations URSSAF", "Frais bancaires", "Loyer et charges", "Prestations de services (BNC)", "Vente de marchandises (BIC)", "Pharmacie"];
  return list.map((t) => ({
    ...t,
    paymentMethod:
      t.paymentMethod ?? (t.label.startsWith("CB") ? "card" : t.label.startsWith("PRLV") ? "direct_debit" : t.label.startsWith("VIR") ? "transfer" : undefined),
    vatRate: t.vatRate ?? (t.categoryConfirmed && t.category && !NO_VAT.includes(t.category) ? 20 : undefined),
    receiptName: t.hasReceipt ? (t.receiptName ?? `${t.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`) : undefined,
  }));
}

function commercant(): Db {
  const db = emptyDb("commercant");
  db.billingMode = "real";
  db.company = { ...CAMILLE, name: "Primeurs de Camille EI", activity: "Commerce de fruits et légumes", naf: "47.21Z", vatRegime: "franchise" };
  db.settings.customized = true;
  db.settings.numbering.invoice.next = 4;
  db.settings.theme.color = "vert";
  db.tax = { ...db.tax, activity: "bic_vente", urssafPeriod: "trimestrielle" };
  db.declarations = [
    { id: "d_urs_t4", kind: "urssaf", period: "T4 2026", start: on(2026, 10, 1), end: on(2026, 12, 31), dueDate: on(2027, 1, 31), status: "upcoming" },
    { id: "d_urs_t3", kind: "urssaf", period: "T3 2026", start: on(2026, 7, 1), end: on(2026, 9, 30), dueDate: on(2026, 10, 31), status: "elsewhere", declaredAt: on(2026, 10, 20) },
  ];
  const M = MANUAL_ACCOUNT_ID;
  db.accounts[0].enabled = true;
  db.contacts = [
    { id: "c_cafe", name: "Café Fictif", kind: "client", type: "entreprise", address: "4 place du Marché, 33000 Bordeaux" },
    { id: "c_resto", name: "Restaurant Exemple", kind: "client", type: "entreprise", address: "17 quai des Chartrons, 33000 Bordeaux" },
    { id: "c_primeurs", name: "Primeurs Fictifs", kind: "supplier" },
  ];
  const ventes = [512, 438, 605, 471, 560, 489, 530, 455];
  const list: Transaction[] = [];
  ventes.forEach((v, i) => {
    list.push(tx(M, daysFrom(-(i * 7 + 1), 18), "Ventes marché du samedi", v, { category: "Vente de marchandises (BIC)" }));
  });
  const achats: [string, number, number, string, boolean][] = [
    ["Achat grossiste Primeurs Fictifs", -232.4, 3, "Achats de marchandises", true],
    ["Achat grossiste Primeurs Fictifs", -198, 10, "Achats de marchandises", true],
    ["Achat grossiste Primeurs Fictifs", -251.6, 17, "Achats de marchandises", false],
    ["Achat grossiste Primeurs Fictifs", -214.9, 24, "Achats de marchandises", true],
    ["Emplacement marché", -45, 5, "Loyer et charges", true],
    ["Emplacement marché", -45, 35, "Loyer et charges", true],
    ["Carburant camion", -72.3, 8, "Transports et déplacements", false],
    ["Carburant camion", -68.1, 29, "Transports et déplacements", true],
    ["Sacs kraft et barquettes", -38.5, 14, "Fournitures et petit équipement", false],
    ["Cotisations URSSAF", -142, 40, "Cotisations URSSAF", true],
  ];
  achats.forEach(([label, amount, day, cat, receipt]) => {
    list.push(tx(M, daysFrom(-day), label, amount, { category: cat, hasReceipt: receipt }));
  });
  const paid = tx(M, daysFrom(-15), "Facture F-2026-002 · Restaurant Exemple", 520, { category: "Vente de marchandises (BIC)", invoiceId: "inv_c2", paymentMethod: "cash" });
  list.push(paid, tx(M, daysFrom(-50), "Ventes marché du samedi", 466, { category: "Vente de marchandises (BIC)" }));
  db.transactions = enrich(list).map((t) => ({ ...t, paymentMethod: t.amount > 0 ? "cash" : "card" }));

  db.invoices = [
    {
      id: "inv_c1", number: "F-2026-003", clientId: "c_cafe", date: daysFrom(-2), dueDate: daysFrom(28), amountTTC: 380,
      status: "sent", lines: [{ label: "Caisse de légumes de saison", quantity: 10, unitPrice: 38 }],
      history: history(["draft", daysFrom(-3)], ["sent", daysFrom(-2)]),
    },
    {
      id: "inv_c2", number: "F-2026-002", clientId: "c_resto", date: daysFrom(-30), dueDate: daysFrom(-15), amountTTC: 520,
      status: "paid", lines: [{ label: "Caisse de légumes de saison", quantity: 13, unitPrice: 40 }],
      history: history(["draft", daysFrom(-31)], ["sent", daysFrom(-30)], ["accepted", daysFrom(-29)], ["paid", daysFrom(-15)]),
    },
  ];
  db.articles = [
    { id: "art1", name: "Caisse de légumes de saison", unitPrice: 38, unit: "caisse", kind: "goods", stock: 24, purchasePrice: 21 },
    { id: "art2", name: "Panier de fruits", unitPrice: 24, unit: "panier", kind: "goods", stock: 3, purchasePrice: 14 },
  ];
  withPayments(db);
  const sansJustif = list.filter((t) => !t.hasReceipt).map((t) => t.id);
  db.inbox = [
    { id: "ev_rec", createdAt: daysFrom(-1, 8), source: "comptes", kind: "receipts_missing", txIds: sansJustif, read: false, done: false },
    { id: "ev_paid", createdAt: daysFrom(-15, 12), source: "facturation", kind: "invoice_paid", refId: "inv_c2", read: true, done: true },
    { id: "ev_profil", createdAt: daysFrom(-9, 9), source: "profil", kind: "profile_incomplete", read: false, done: false },
    { id: "ev_einv", createdAt: daysFrom(-3, 9), source: "facturation", kind: "einvoicing_setup", read: false, done: false },
  ];
  db.documents = [
    { id: "doc_rec_2026", kind: "livre_recettes", period: "2026" },
    { id: "doc_ach_2026", kind: "livre_achats", period: "2026" },
    { id: "doc_att_2026", kind: "attestation", period: "2026" },
  ];
  return db;
}

/** Plusieurs comptes : compte pro, deux banques connectées (Business) et la saisie manuelle pour l'espèce. */
function multi(): Db {
  const db = freelance();
  db.scenario = "multi";
  db.plan = { tier: "business" };
  db.accounts[0].enabled = true;
  db.accounts.push(
    { id: "acc_bnp", type: "bridge", name: "BNP Paribas", iban: "FR76 3000 4000 0312 3456 7890 143", createdAt: on(2025, 3, 2), openingBalance: 5120.4, lastSyncAt: daysFrom(0, 7) },
    { id: "acc_qonto", type: "bridge", name: "Qonto", iban: "FR76 1695 8000 0177 6655 4433 221", createdAt: on(2025, 6, 18), openingBalance: 890, lastSyncAt: daysFrom(-1, 22) },
  );
  const bnp = (label: string, amount: number, day: number, extra: Partial<Transaction> = {}) =>
    tx("acc_bnp", daysFrom(-day, 11), label, amount, { category: undefined, categoryConfirmed: false, hasReceipt: false, ...extra });
  const qonto = (label: string, amount: number, day: number, extra: Partial<Transaction> = {}) =>
    tx("acc_qonto", daysFrom(-day, 15), label, amount, { category: undefined, categoryConfirmed: false, hasReceipt: false, ...extra });
  db.transactions.push(
    ...enrich([
      bnp("CB CARREFOUR CITY", -42.3, 0, { categorySuggested: "Repas hors domicile" }),
      bnp("PRLV EDF PRO", -88.5, 2, { categorySuggested: "Loyer et charges" }),
      bnp("VIR LIBRAIRIE IMAGINAIRE", 980, 6, { category: "Prestations de services (BNC)", categoryConfirmed: true, hasReceipt: true }),
      bnp("CB LEROY MERLIN", -64.9, 8, { category: "Fournitures et petit équipement", categoryConfirmed: true }),
      bnp("CB AMAZON MKTPLACE", -27.9, 11, { categorySuggested: "Fournitures et petit équipement" }),
      bnp("CB PHARMACIE CENTRALE", -18.6, 13, { category: "Pharmacie", categoryConfirmed: true }),
      qonto("CB OPENAI", -23, 1, { categorySuggested: "Abonnements logiciels" }),
      qonto("CB FIGMA", -15, 9, { category: "Abonnements logiciels", categoryConfirmed: true, hasReceipt: true }),
      qonto("VIR STUDIO EXEMPLE", 1200, 15, { category: "Prestations de services (BNC)", categoryConfirmed: true, hasReceipt: true }),
    ]),
    ...enrich([
      tx(MANUAL_ACCOUNT_ID, daysFrom(-3, 18), "Vente atelier (espèces)", 120, { category: "Prestations de services (BNC)", paymentMethod: "cash" }),
      tx(MANUAL_ACCOUNT_ID, daysFrom(-10, 12), "Parking (espèces)", -6, { category: "Transports et déplacements", paymentMethod: "cash", hasReceipt: false }),
    ]),
  );
  return db;
}
