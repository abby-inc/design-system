"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, BookmarkPlus, Check, ChevronDown, CircleAlert, Copy, Ellipsis, FlaskConical, Mail, Plus, Trash2, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate, maskIban } from "../../_data/format";
import { defaultVatRate, DOC_LABEL, invoiceTotals, nextNumber } from "../../_data/selectors";
import { actions, toast, useDb, type InvoiceInput } from "../../_data/store";
import type { Invoice, InvoiceLine, LineKind, Recurrence, SalesDocType } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { Chips } from "../../_ui/chips";
import { BillingOnboarding } from "./billing-onboarding";
import { ClientSection } from "./client-section";
import { EmailFields, useEmailDraft } from "./doc-dialogs";
import { InvoicePreview, termLabel } from "./invoice-preview";

type LineDraft = {
  label: string;
  quantity: string;
  unitPrice: string;
  description: string;
  unit: string;
  vat: string; // "doc" = taux du document
  discount: string;
  kind: LineKind;
  articleId?: string;
  open?: boolean; // détails de la ligne dépliés
};

const NO_VAT = "none";
const DOC_VAT = "doc";
const NO_RIB = "none";
const TERMS = [0, 15, 30, 45] as const;
const VALIDITY = [15, 30, 60, 90] as const;
const VAT_OPTIONS = [
  { value: "20", label: "TVA 20 %" },
  { value: "10", label: "TVA 10 %" },
  { value: "5.5", label: "TVA 5,5 %" },
  { value: "2.1", label: "TVA 2,1 %" },
  { value: NO_VAT, label: "TVA non applicable (art. 293 B du CGI)" },
];
const KIND_LABEL: Record<LineKind, string> = { service: "Prestation", goods: "Marchandise", disbursement: "Débours" };

const num = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
const fr = (n: number) => String(n).replace(".", ",");
const emptyLine = (): LineDraft => ({ label: "", quantity: "1", unitPrice: "", description: "", unit: "", vat: DOC_VAT, discount: "", kind: "service" });

function toDraft(l: InvoiceLine): LineDraft {
  return {
    label: l.label,
    quantity: fr(l.quantity),
    unitPrice: fr(l.unitPrice),
    description: l.description ?? "",
    unit: l.unit ?? "",
    vat: l.vatRate === null ? NO_VAT : l.vatRate === undefined ? DOC_VAT : String(l.vatRate),
    discount: l.discount ? fr(l.discount) : "",
    kind: l.kind ?? "service",
    articleId: l.articleId,
  };
}

function toLine(l: LineDraft): InvoiceLine {
  const out: InvoiceLine = { label: l.label.trim(), quantity: num(l.quantity) || 0, unitPrice: num(l.unitPrice) || 0 };
  if (l.description.trim()) out.description = l.description.trim();
  if (l.unit.trim()) out.unit = l.unit.trim();
  if (l.vat !== DOC_VAT) out.vatRate = l.vat === NO_VAT ? null : Number(l.vat);
  if (num(l.discount) > 0) out.discount = num(l.discount);
  if (l.kind !== "service") out.kind = l.kind;
  if (l.articleId) out.articleId = l.articleId;
  return out;
}

const NEW_TITLE: Record<SalesDocType, string> = {
  invoice: "Nouvelle facture",
  deposit: "Facture d’acompte",
  credit: "Nouvel avoir",
  quote: "Nouveau devis",
};

/**
 * Création et modification d'un document de vente (facture, devis, avoir, acompte), en plein écran : le formulaire
 * à gauche, le document à droite.
 * - trois blocs dans l'ordre du document : Client, Prestations, Paiement (ou Validité pour un devis) ;
 * - les choix fréquents en un clic (articles, délai), le détail d'une ligne (unité, TVA, remise, débours) replié ;
 * - le brouillon s'enregistre tout seul dès qu'un client est choisi ;
 * - « Finaliser » ouvre un récapitulatif, puis l'e-mail d'envoi, avant de numéroter le document.
 */
export function InvoiceEditor(props: { invoice?: Invoice; newType?: SalesDocType; presetClientId?: string }) {
  const db = useDb();
  const router = useRouter();
  // Toute première facture : l'onboarding facturation (apparence, entreprise, test ou réel) passe avant l'éditeur.
  if (!db.billingMode && !props.invoice) {
    return <BillingOnboarding onDone={() => undefined} onCancel={() => router.push(routes.facturation)} />;
  }
  return <Editor {...props} />;
}

function Editor({ invoice, newType = "invoice", presetClientId }: { invoice?: Invoice; newType?: SalesDocType; presetClientId?: string }) {
  const db = useDb();
  const router = useRouter();
  const type: SalesDocType = invoice?.type ?? (invoice ? "invoice" : newType);
  const test = db.billingMode === "test";
  const ribAccounts = db.accounts.filter((a) => a.iban);
  const related = invoice?.relatedId ? db.invoices.find((d) => d.id === invoice.relatedId) : undefined;
  const isQuote = type === "quote";
  const isCredit = type === "credit";
  const noun = DOC_LABEL[type].toLowerCase();

  const [draftId, setDraftId] = useState(invoice?.id);
  const [clientId, setClientId] = useState(invoice?.clientId ?? presetClientId ?? "");
  const [lines, setLines] = useState<LineDraft[]>(invoice?.lines.length ? invoice.lines.map(toDraft) : [emptyLine()]);
  const [vat, setVat] = useState(() => {
    const rate = invoice ? invoice.vatRate : defaultVatRate(db);
    return rate ? String(rate) : NO_VAT;
  });
  const presetClient = db.contacts.find((c) => c.id === (invoice?.clientId ?? presetClientId));
  const [term, setTerm] = useState<number>(invoice?.paymentTermDays ?? presetClient?.defaultTermDays ?? db.settings.defaultTermDays);
  const [validity, setValidity] = useState<number>(invoice?.validityDays ?? 30);
  const [account, setAccount] = useState(invoice ? (invoice.receivingAccountId ?? NO_RIB) : (ribAccounts[0]?.id ?? NO_RIB));
  const [note, setNote] = useState(invoice?.note ?? "");
  const [title, setTitle] = useState(invoice?.title ?? "");
  const [delivery, setDelivery] = useState(invoice?.deliveryDate?.slice(0, 10) ?? "");
  const [discountKind, setDiscountKind] = useState<"percent" | "amount">(invoice?.discount?.kind ?? "percent");
  const [discount, setDiscount] = useState(invoice?.discount ? fr(invoice.discount.value) : "");
  const [shown, setShown] = useState({
    title: !!invoice?.title,
    discount: !!invoice?.discount,
    delivery: !!invoice?.deliveryDate,
    note: !!invoice?.note,
    recurrence: false,
  });
  const stripe = db.settings.online.stripe === "connected";
  const [online, setOnline] = useState(invoice?.onlinePayment ?? (stripe && db.settings.online.byDefault));
  const [advance, setAdvance] = useState(!!invoice?.immediateAdvance);
  const [currency, setCurrency] = useState(invoice?.currency ?? "EUR");
  const [locale, setLocale] = useState<"fr" | "en">(invoice?.locale ?? "fr");
  const [intl, setIntl] = useState(!!invoice?.currency || !!invoice?.locale);
  const [frequency, setFrequency] = useState<Recurrence["frequency"]>("monthly");
  const [recurrenceEnd, setRecurrenceEnd] = useState("");
  const [autoSend, setAutoSend] = useState(true);

  const [today] = useState(() => new Date());
  const [save, setSave] = useState<"idle" | "saving" | "saved">(invoice ? "saved" : "idle");
  const [tried, setTried] = useState(false);
  const [step, setStep] = useState<"closed" | "recap" | "email" | "done">("closed");
  const [done, setDone] = useState<{ id: string; number: string } | null>(null);

  const client = db.contacts.find((c) => c.id === clientId);
  const sapAdvance = !!db.company?.sap && client?.type === "particulier" && !isQuote && !isCredit;
  const business = db.plan.tier === "business";
  const vatRate = vat === NO_VAT ? undefined : Number(vat);
  const discountValue = num(discount) > 0 ? { kind: discountKind, value: num(discount) } : undefined;
  const parsed: InvoiceLine[] = lines.filter((l) => l.label.trim() || l.unitPrice).map(toLine);
  const complete = parsed.filter((l) => l.label && l.quantity !== 0 && l.unitPrice !== 0);
  const totals = invoiceTotals(parsed, vatRate, discountValue);
  const receiving = db.accounts.find((a) => a.id === account);
  const email = useEmailDraft({ type: invoice?.type ?? (type === "invoice" ? undefined : type), number: undefined, amountTTC: totals.ttc }, client?.email, "");

  // Ce qui bloque la finalisation, affiché au bon endroit quand on essaie.
  const problems = {
    client: !clientId
      ? "Choisissez ou ajoutez un client."
      : !client?.address
        ? "Ajoutez l’adresse de votre client : elle est obligatoire sur une facture."
        : undefined,
    lines:
      complete.length === 0
        ? "Ajoutez au moins une ligne avec un prix."
        : complete.length < parsed.length
          ? "Complétez ou supprimez les lignes sans désignation ou sans prix."
          : totals.ttc <= 0
            ? "Le total doit être positif."
            : undefined,
  };
  const ready = !problems.client && !problems.lines;

  // ——— Enregistrement automatique du brouillon ———
  const payload: InvoiceInput = {
    type,
    clientId,
    lines: parsed,
    vatRate: vatRate ?? null,
    paymentTermDays: isQuote || isCredit ? null : term,
    validityDays: isQuote ? validity : null,
    receivingAccountId: account === NO_RIB ? null : account,
    note: shown.note ? note.trim() : "",
    title: shown.title ? title.trim() : "",
    deliveryDate: shown.delivery && delivery ? new Date(`${delivery}T12:00:00`).toISOString() : null,
    discount: shown.discount ? (discountValue ?? null) : null,
    onlinePayment: !isQuote && !isCredit && stripe && online,
    immediateAdvance: sapAdvance && advance,
    currency: intl && currency !== "EUR" ? currency : null,
    locale: intl && locale === "en" ? "en" : null,
  };
  // Clé stable du contenu : l'enregistrement automatique ne repart que quand quelque chose change vraiment.
  const payloadKey = JSON.stringify(payload);
  const lastSaved = useRef(invoice ? payloadKey : "");
  const saving = useRef<Promise<string | undefined> | null>(null);

  const persist = async (): Promise<string | undefined> => {
    if (!clientId) return draftId;
    if (payloadKey === lastSaved.current && draftId) return draftId;
    setSave("saving");
    const res = draftId ? await actions.updateInvoice(draftId, payload, { silent: true }) : await actions.createInvoice(payload, { silent: true });
    if (!res) {
      setSave("idle");
      return draftId;
    }
    lastSaved.current = payloadKey;
    setDraftId(res.id);
    setSave("saved");
    return res.id;
  };

  useEffect(() => {
    if (!clientId || done) return;
    const t = setTimeout(() => {
      saving.current = persist();
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payloadKey]);

  const flush = async () => {
    if (saving.current) await saving.current;
    return persist();
  };

  const section = isQuote ? `${routes.facturation}?onglet=devis` : routes.facturation;
  const close = async () => {
    const id = await flush();
    router.push(id ? `${section}${isQuote ? "&" : "?"}filtre=draft` : section);
  };

  const finalize = async () => {
    setTried(true);
    if (!ready) return;
    await flush();
    setStep("recap");
  };

  const send = async () => {
    const id = await flush();
    if (!id) return;
    const success = test ? `${DOC_LABEL[type]} test finalisé${isQuote ? "" : "e"}` : isCredit ? "Avoir émis" : `${DOC_LABEL[type]} envoyé${isQuote ? "" : "e"}`;
    const res = await actions.sendInvoice(id, success, test ? undefined : email.recipients);
    if (!res) return;
    if (shown.recurrence && type === "invoice") {
      const next = new Date();
      if (frequency === "weekly") next.setDate(next.getDate() + 7);
      else next.setMonth(next.getMonth() + (frequency === "monthly" ? 1 : frequency === "quarterly" ? 3 : 12));
      await actions.createRecurrence({
        invoiceId: id,
        frequency,
        nextDate: next.toISOString(),
        endDate: recurrenceEnd ? new Date(`${recurrenceEnd}T12:00:00`).toISOString() : undefined,
        autoSend,
      });
    }
    // Le succès remplace le récapitulatif dans la même fenêtre : pas deux fenêtres l'une sur l'autre.
    setDone({ id, number: res.number });
    setStep("done");
    setTimeout(() => router.push(`${section}${isQuote ? "&" : "?"}facture=${id}`), 1600);
  };

  const updateLine = (i: number, patch: Partial<LineDraft>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const move = (i: number, d: -1 | 1) =>
    setLines((ls) => {
      const j = i + d;
      if (j < 0 || j >= ls.length) return ls;
      const next = [...ls];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const addArticle = (id: string) => {
    const a = db.articles.find((x) => x.id === id);
    if (!a) return;
    setLines((ls) => {
      // Le même article une deuxième fois : on augmente la quantité au lieu de dupliquer la ligne.
      const same = ls.findIndex((l) => l.articleId === a.id || (l.label.trim() === a.name && num(l.unitPrice) === a.unitPrice));
      if (same >= 0) return ls.map((l, j) => (j === same ? { ...l, quantity: fr((num(l.quantity) || 0) + 1) } : l));
      const item: LineDraft = {
        ...emptyLine(),
        label: a.name,
        unitPrice: fr(a.unitPrice),
        unit: a.unit,
        description: a.description ?? "",
        kind: a.kind ?? "service",
        vat: a.vatRate === undefined ? DOC_VAT : a.vatRate === null ? NO_VAT : String(a.vatRate),
        articleId: a.id,
      };
      // Remplace la ligne vide de départ plutôt que d'en ajouter une deuxième.
      const emptyAt = ls.findIndex((l) => !l.label.trim() && !l.unitPrice);
      return emptyAt >= 0 ? ls.map((l, j) => (j === emptyAt ? item : l)) : [...ls, item];
    });
  };

  const dueOn = new Date(today.getTime() + term * 86_400_000).toISOString();
  const validUntil = new Date(today.getTime() + validity * 86_400_000).toISOString();
  const b2b = client?.type !== "particulier";
  const title0 = invoice ? `${DOC_LABEL[type]} en brouillon` : test ? `${NEW_TITLE[type]} test` : NEW_TITLE[type];

  return (
    <div className="fixed inset-0 z-overlay flex flex-col bg-canvas">
      {test && (
        <div className="flex items-center justify-center gap-2 bg-success-soft px-4 py-2 text-body-sm text-success-soft-foreground">
          <FlaskConical aria-hidden className="icon-sm" />
          <span>
            <strong className="text-label-md">Vous êtes en mode test.</strong> Vos documents ne sont pas envoyés à vos clients.
          </span>
        </div>
      )}

      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-background px-6">
        <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Fermer" onClick={close} />
        <h1 className="text-heading-sm text-foreground">{title0}</h1>
        {related && (
          <span className="text-body-sm text-muted-foreground">
            {isCredit ? "sur la facture" : "sur le devis"} {related.number}
          </span>
        )}
        <span className="flex items-center gap-2 text-body-sm text-muted-foreground" aria-live="polite">
          {save === "saving" && (
            <>
              <Spinner size="sm" label="" /> Enregistrement…
            </>
          )}
          {save === "saved" && (
            <>
              <Check aria-hidden className="icon-sm text-success-soft-foreground" /> Brouillon enregistré
            </>
          )}
          {save === "idle" && !clientId && "Le brouillon s’enregistre dès que vous choisissez un client"}
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Formulaire */}
        <div className="flex w-[600px] shrink-0 flex-col overflow-y-auto border-r border-border bg-background">
          <div className="flex flex-col gap-8 px-8 py-8">
            <Block n={1} title="Client" error={tried ? problems.client : undefined}>
              {isCredit && client ? (
                <p className="rounded-2xl p-4 text-body-sm text-foreground inset-ring inset-ring-border">
                  {client.name} · le client de la facture {related?.number}
                </p>
              ) : (
                <ClientSection
                  clientId={clientId}
                  onChange={(id) => {
                    setClientId(id);
                    const c = db.contacts.find((x) => x.id === id);
                    if (c?.defaultTermDays !== undefined && !invoice) setTerm(c.defaultTermDays);
                  }}
                  invalid={tried && !!problems.client}
                />
              )}
            </Block>

            <Block n={2} title={isQuote ? "Proposition" : "Prestations"} error={tried ? problems.lines : undefined}>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_7.5rem_2rem_2rem] gap-2 text-label-sm text-muted-foreground">
                  <span>Désignation</span>
                  <span>Qté</span>
                  <span>Prix unitaire {vatRate ? "HT" : ""}</span>
                  <span />
                  <span />
                </div>
                {lines.map((l, i) => (
                  <LineRow
                    key={i}
                    i={i}
                    line={l}
                    total={lines.length}
                    tried={tried}
                    docVat={vatRate}
                    onChange={(patch) => updateLine(i, patch)}
                    onArticle={(name) => {
                      const art = db.articles.find((a) => a.name === name);
                      if (art && !l.unitPrice) {
                        updateLine(i, {
                          label: name,
                          unitPrice: fr(art.unitPrice),
                          unit: art.unit,
                          description: art.description ?? "",
                          kind: art.kind ?? "service",
                          articleId: art.id,
                        });
                      } else updateLine(i, { label: name });
                    }}
                    onMove={(d) => move(i, d)}
                    onDuplicate={() => setLines((ls) => [...ls.slice(0, i + 1), { ...l, open: false }, ...ls.slice(i + 1)])}
                    onRemove={() => setLines((ls) => (ls.length === 1 ? [emptyLine()] : ls.filter((_, j) => j !== i)))}
                    onSaveArticle={async () => {
                      const ln = toLine(l);
                      const a = await actions.createArticle({
                        name: ln.label,
                        unitPrice: ln.unitPrice,
                        unit: ln.unit ?? "unité",
                        kind: ln.kind ?? "service",
                        description: ln.description,
                        vatRate: ln.vatRate,
                      });
                      if (a) updateLine(i, { articleId: a.id });
                    }}
                  />
                ))}
                <datalist id="invoice-articles">
                  {db.articles.map((a) => (
                    <option key={a.id} value={a.name} />
                  ))}
                </datalist>
                <Button variant="ghost" size="sm" className="self-start" iconLeft={<Plus />} onClick={() => setLines((ls) => [...ls, emptyLine()])}>
                  Ajouter une ligne
                </Button>
              </div>

              {db.articles.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-label-sm text-muted-foreground">Vos articles, en un clic</p>
                  <div className="flex flex-wrap gap-2">
                    {db.articles.map((a) => (
                      <Button key={a.id} variant="outline" size="xs" iconLeft={<Plus />} onClick={() => addArticle(a.id)}>
                        {a.name} · {formatAmount(a.unitPrice)}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4">
                <Field label="TVA" hint="S’applique aux lignes sans taux propre (détail de la ligne).">
                  <Select value={vat} onValueChange={setVat} aria-label="TVA">
                    {VAT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </Select>
                </Field>
                {shown.discount && (
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Field label="Remise sur le total">
                        <Input inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value)} append={discountKind === "percent" ? "%" : "€"} />
                      </Field>
                    </div>
                    <Chips
                      legend="Type de remise"
                      options={[
                        { value: "percent", label: "%" },
                        { value: "amount", label: "€" },
                      ]}
                      value={discountKind}
                      onChange={setDiscountKind}
                    />
                    <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Retirer la remise" onClick={() => setShown((s) => ({ ...s, discount: false }))} />
                  </div>
                )}
                <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-body-sm">
                  {totals.discountAmount > 0 && (
                    <>
                      <dt className="text-muted-foreground">Remise</dt>
                      <dd className="text-right tabular-nums">−{formatAmount(totals.discountAmount)}</dd>
                    </>
                  )}
                  {totals.vatByRate.length ? (
                    <>
                      <dt className="text-muted-foreground">Total HT</dt>
                      <dd className="text-right tabular-nums">{formatAmount(totals.ht)}</dd>
                      {totals.vatByRate.map((v) => (
                        <div key={v.rate} className="contents">
                          <dt className="text-muted-foreground">TVA {String(v.rate).replace(".", ",")} %</dt>
                          <dd className="text-right tabular-nums">{formatAmount(v.amount)}</dd>
                        </div>
                      ))}
                    </>
                  ) : null}
                  <dt className="text-label-md text-foreground">Total {totals.vatByRate.length ? "TTC" : ""}</dt>
                  <dd className="text-right text-heading-sm tabular-nums text-foreground">{formatAmount(isCredit ? -totals.ttc : totals.ttc)}</dd>
                </dl>
              </div>
            </Block>

            {!isCredit && (
              <Block n={3} title={isQuote ? "Validité" : "Paiement"}>
                {isQuote ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-label-md text-foreground">Durée de validité</p>
                    <Chips
                      legend="Durée de validité"
                      options={VALIDITY.map((d) => ({ value: String(d), label: `${d} jours` }))}
                      value={String(validity)}
                      onChange={(v) => setValidity(Number(v))}
                    />
                    <p className="text-body-xs text-muted-foreground">Valable jusqu’au {formatDate(validUntil)} si vous l’envoyez aujourd’hui.</p>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-2">
                      <p className="text-label-md text-foreground">Délai de paiement</p>
                      <Chips
                        legend="Délai de paiement"
                        options={TERMS.map((d) => ({ value: String(d), label: termLabel(d) }))}
                        value={String(term)}
                        onChange={(v) => setTerm(Number(v))}
                      />
                      <p className="text-body-xs text-muted-foreground">
                        {term === 0 ? "Votre client paie dès réception de la facture." : `Échéance le ${formatDate(dueOn)} si vous finalisez aujourd’hui.`}
                      </p>
                    </div>
                    <label className="flex items-start gap-3 rounded-2xl p-4 text-body-sm inset-ring inset-ring-border">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 accent-primary"
                        disabled={!stripe}
                        checked={stripe && online}
                        onChange={(e) => setOnline(e.target.checked)}
                      />
                      <span className="flex flex-col gap-0.5">
                        <span className="text-label-md text-foreground">Paiement par carte en ligne</span>
                        <span className="text-muted-foreground">
                          {stripe
                            ? "Un lien de paiement figure sur la facture : votre client paie en deux clics, Abby la marque payée."
                            : "Activez-le dans Paramètres › Facturation pour être payé plus vite."}
                        </span>
                      </span>
                    </label>
                    {sapAdvance && (
                      <label className="flex items-start gap-3 rounded-2xl p-4 text-body-sm inset-ring inset-ring-border">
                        <input
                          type="checkbox"
                          className="mt-0.5 size-4 accent-primary"
                          disabled={!client?.sapImmediate}
                          checked={!!client?.sapImmediate && advance}
                          onChange={(e) => setAdvance(e.target.checked)}
                        />
                        <span className="flex flex-col gap-0.5">
                          <span className="text-label-md text-foreground">Avance immédiate URSSAF</span>
                          <span className="text-muted-foreground">
                            {client?.sapImmediate
                              ? "Votre client valide en ligne et ne paie que 50 %. L’URSSAF vous verse la totalité."
                              : "Votre client n’est pas encore inscrit : envoyez-lui le formulaire depuis sa fiche."}
                          </span>
                        </span>
                      </label>
                    )}
                    <Field label="Compte de réception" hint="Son RIB est imprimé sur la facture : le paiement arrive sur ce compte.">
                      <Select value={account} onValueChange={setAccount} aria-label="Compte de réception">
                        {ribAccounts.map((a) => (
                          <SelectItem key={a.id} value={a.id}>
                            {a.name} · {maskIban(a.iban)}
                          </SelectItem>
                        ))}
                        <SelectItem value={NO_RIB}>Sans RIB (suivi dans la saisie manuelle)</SelectItem>
                      </Select>
                    </Field>
                  </>
                )}
              </Block>
            )}

            {/* Options : repliées tant qu'on ne s'en sert pas. */}
            <section className="flex flex-col gap-4">
              {shown.title && (
                <Field label="Titre du document" hint="Affiché en tête du document et dans vos listes.">
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Refonte du site vitrine" />
                </Field>
              )}
              {shown.delivery && (
                <Field label="Date de livraison ou d’exécution">
                  <Input type="date" value={delivery} onChange={(e) => setDelivery(e.target.value)} />
                </Field>
              )}
              {intl && (
                <div className="grid grid-cols-2 gap-4 rounded-2xl p-4 inset-ring inset-ring-border">
                  <Field label="Devise">
                    <Select value={currency} onValueChange={setCurrency}>
                      {["EUR", "USD", "GBP", "CHF", "CAD"].map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Langue du document">
                    <Select value={locale} onValueChange={(v) => setLocale(v as "fr" | "en")}>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="en">Anglais</SelectItem>
                    </Select>
                  </Field>
                  {currency !== "EUR" && (
                    <p className="col-span-2 text-body-xs text-muted-foreground">
                      Taux de change du jour appliqué pour votre comptabilité ; la facture est imprimée en {currency}.
                    </p>
                  )}
                </div>
              )}
              {shown.recurrence && (
                <div className="flex flex-col gap-3 rounded-2xl p-4 inset-ring inset-ring-border">
                  <div className="flex items-center justify-between">
                    <p className="text-label-md text-foreground">Facture récurrente</p>
                    <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Retirer la récurrence" onClick={() => setShown((s) => ({ ...s, recurrence: false }))} />
                  </div>
                  <Chips
                    legend="Fréquence"
                    options={[
                      { value: "weekly", label: "Chaque semaine" },
                      { value: "monthly", label: "Chaque mois" },
                      { value: "quarterly", label: "Chaque trimestre" },
                      { value: "yearly", label: "Chaque année" },
                    ]}
                    value={frequency}
                    onChange={(v) => setFrequency(v as Recurrence["frequency"])}
                  />
                  <Field label="Jusqu’au" hint="Facultatif : sans date, elle continue jusqu’à ce que vous l’arrêtiez.">
                    <Input type="date" value={recurrenceEnd} onChange={(e) => setRecurrenceEnd(e.target.value)} />
                  </Field>
                  <label className="flex items-center gap-3 text-body-sm text-foreground">
                    <input type="checkbox" className="size-4 accent-primary" checked={autoSend} onChange={(e) => setAutoSend(e.target.checked)} />
                    Envoyer automatiquement chaque facture (sinon, Abby prépare un brouillon)
                  </label>
                </div>
              )}
              {shown.note && (
                <Field label="Message sur le document" hint="Par exemple : la référence de commande de votre client.">
                  <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Merci pour votre confiance." />
                </Field>
              )}
              <div className="flex flex-wrap gap-2">
                {!shown.title && <OptionButton onClick={() => setShown((s) => ({ ...s, title: true }))}>Titre</OptionButton>}
                {!shown.discount && <OptionButton onClick={() => setShown((s) => ({ ...s, discount: true }))}>Remise</OptionButton>}
                {!shown.delivery && !isCredit && <OptionButton onClick={() => setShown((s) => ({ ...s, delivery: true }))}>Date de livraison</OptionButton>}
                {!shown.note && <OptionButton onClick={() => setShown((s) => ({ ...s, note: true }))}>Message</OptionButton>}
                {!intl && (
                  <Button
                    variant="outline"
                    size="xs"
                    iconLeft={<Plus />}
                    onClick={() => (business ? setIntl(true) : toast("Devise et langue étrangères : disponibles avec Business", "info"))}
                  >
                    Devise et langue{business ? "" : " · Business"}
                  </Button>
                )}
                {!shown.recurrence && type === "invoice" && !invoice?.recurrenceId && (
                  <OptionButton onClick={() => setShown((s) => ({ ...s, recurrence: true }))}>Récurrence</OptionButton>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Aperçu */}
        <div className="min-w-0 flex-1 overflow-y-auto bg-surface-subtle px-10 py-8">
          <InvoicePreview
            type={type}
            number={invoice?.number}
            client={client}
            lines={parsed}
            vatRate={vatRate}
            discount={shown.discount ? discountValue : undefined}
            term={isQuote || isCredit ? undefined : term}
            validityDays={isQuote ? validity : undefined}
            title={shown.title ? title.trim() : undefined}
            deliveryDate={shown.delivery && delivery ? delivery : undefined}
            relatedNumber={related?.number}
            account={receiving}
            note={shown.note ? note.trim() : undefined}
            test={test}
            currency={intl ? currency : "EUR"}
            locale={intl ? locale : "fr"}
            mentions={sapAdvance && advance && client?.sapImmediate ? ["Avance immédiate de crédit d’impôt : le client règle 50 %, l’URSSAF verse le solde."] : undefined}
          />
        </div>
      </div>

      <footer className="flex h-18 shrink-0 items-center gap-4 border-t border-border bg-background px-6">
        <p className="text-body-sm text-muted-foreground">
          Total {totals.vatByRate.length ? "TTC" : ""}{" "}
          <span className="text-heading-sm tabular-nums text-foreground">{formatAmount(isCredit ? -totals.ttc : totals.ttc)}</span>
        </p>
        {tried && !ready && (
          <p className="flex items-center gap-1.5 text-body-sm text-destructive">
            <CircleAlert aria-hidden className="icon-sm" /> Il reste {[problems.client, problems.lines].filter(Boolean).length === 2 ? "deux points" : "un point"} à compléter
          </p>
        )}
        <div className="ml-auto flex items-center gap-3">
          <Button variant="secondary" onClick={close}>
            Enregistrer et fermer
          </Button>
          <Button iconLeft={<Check />} onClick={finalize}>
            {isCredit ? "Émettre l’avoir" : "Finaliser"}
          </Button>
        </div>
      </footer>

      <Dialog open={step !== "closed"} onOpenChange={(o) => !o && step !== "done" && setStep("closed")}>
        <DialogContent size={step === "email" ? "lg" : "md"}>
          {step === "done" && done ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <DecorativeIcon icon={<Check />} tone="primary" size="lg" />
              <DialogTitle>
                {test ? `Bravo, votre ${noun} test est finalisé${isQuote || isCredit ? "" : "e"} !` : `${DOC_LABEL[type]} ${done.number} ${isCredit ? "émis" : isQuote ? "envoyé" : "envoyée"}`}
              </DialogTitle>
              <DialogDescription>
                {test
                  ? "Il apparaît dans votre liste, avec le bandeau mode test."
                  : isQuote
                    ? "Abby vous prévient dès que votre client signe."
                    : isCredit
                      ? "Il vient en déduction de la facture d’origine."
                      : "Abby suit son paiement et vous prévient à chaque étape."}
              </DialogDescription>
            </div>
          ) : step === "email" ? (
            <>
              <DialogTitle>Message à votre client</DialogTitle>
              <DialogDescription>
                {b2b && !isQuote
                  ? "La facture part par la facturation électronique. Ce message accompagne la copie envoyée par e-mail."
                  : `Le ${noun} part par e-mail, avec le PDF en pièce jointe.`}
              </DialogDescription>
              <DialogBody>
                <EmailFields draft={email} attachment={`${nextNumber(db, isQuote ? "quote" : isCredit ? "credit" : "invoice")}.pdf`} />
              </DialogBody>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setStep("recap")}>
                  Retour
                </Button>
                <Button iconLeft={<Mail />} disabled={!email.to.trim() && !b2b} onClick={send}>
                  {isQuote ? "Envoyer le devis" : isCredit ? "Émettre et envoyer" : "Finaliser et envoyer"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogTitle>{test ? `Finaliser le ${noun} test ?` : isQuote ? "Envoyer le devis ?" : isCredit ? "Émettre l’avoir ?" : "Finaliser la facture ?"}</DialogTitle>
              <DialogDescription>
                {test
                  ? "Il reçoit un numéro, comme un vrai document. Il n’est pas envoyé à votre client."
                  : isQuote
                    ? "Il reçoit son numéro. Votre client pourra le signer en ligne."
                    : "Il reçoit son numéro et ne se modifie plus : pour le corriger ensuite, vous ferez un avoir."}
              </DialogDescription>
              <DialogBody>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl bg-muted p-4 text-body-sm">
                  <dt className="text-muted-foreground">Client</dt>
                  <dd className="text-foreground">{client?.name}</dd>
                  <dt className="text-muted-foreground">Montant</dt>
                  <dd className="text-label-md text-foreground tabular-nums">
                    {formatAmount(isCredit ? -totals.ttc : totals.ttc)} {totals.vatByRate.length ? "TTC" : ""}
                  </dd>
                  {!isCredit && (
                    <>
                      <dt className="text-muted-foreground">{isQuote ? "Valable jusqu’au" : "Échéance"}</dt>
                      <dd className="text-foreground">{isQuote ? formatDate(validUntil) : term === 0 ? "À réception" : formatDate(dueOn)}</dd>
                    </>
                  )}
                  <dt className="text-muted-foreground">Envoi</dt>
                  <dd className="text-foreground">
                    {test ? "Aucun (mode test)" : b2b && !isQuote ? "Facturation électronique, avec une copie par e-mail" : "Par e-mail"}
                  </dd>
                </dl>
              </DialogBody>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setStep("closed")}>
                  Revenir
                </Button>
                {test ? (
                  <Button iconLeft={<Check />} onClick={send}>
                    Finaliser
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      email.prepare(client?.name, client?.email, invoice?.number ?? nextNumber(db, isQuote ? "quote" : isCredit ? "credit" : "invoice"));
                      setStep("email");
                    }}
                  >
                    Continuer
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LineRow({
  i,
  line: l,
  total,
  tried,
  docVat,
  onChange,
  onArticle,
  onMove,
  onDuplicate,
  onRemove,
  onSaveArticle,
}: {
  i: number;
  line: LineDraft;
  total: number;
  tried: boolean;
  docVat?: number;
  onChange: (patch: Partial<LineDraft>) => void;
  onArticle: (name: string) => void;
  onMove: (d: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onSaveArticle: () => void;
}) {
  const extras = [
    l.unit && l.unit,
    l.vat !== DOC_VAT && (l.vat === NO_VAT ? "sans TVA" : `TVA ${l.vat.replace(".", ",")} %`),
    num(l.discount) > 0 && `remise ${l.discount} %`,
    l.kind !== "service" && KIND_LABEL[l.kind].toLowerCase(),
    l.description && "description",
  ].filter(Boolean);
  return (
    <div className={cn("flex flex-col gap-2", l.open && "rounded-2xl bg-surface-subtle p-2 -mx-2")}>
      <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_7.5rem_2rem_2rem] items-center gap-2">
        <Input
          aria-label={`Désignation, ligne ${i + 1}`}
          placeholder="Ce que vous facturez"
          value={l.label}
          list="invoice-articles"
          invalid={tried && !!l.unitPrice && !l.label.trim()}
          onChange={(e) => onArticle(e.target.value)}
        />
        <Input aria-label={`Quantité, ligne ${i + 1}`} inputMode="decimal" value={l.quantity} onChange={(e) => onChange({ quantity: e.target.value })} />
        <Input
          aria-label={`Prix unitaire, ligne ${i + 1}`}
          inputMode="decimal"
          append="€"
          value={l.unitPrice}
          invalid={tried && !!l.label.trim() && !num(l.unitPrice)}
          onChange={(e) => onChange({ unitPrice: e.target.value })}
        />
        <IconButton
          size="sm"
          variant="ghost"
          icon={<ChevronDown className={cn("transition-transform duration-fast", l.open && "rotate-180")} />}
          aria-label={l.open ? `Replier le détail de la ligne ${i + 1}` : `Détail de la ligne ${i + 1} (unité, TVA, remise)`}
          aria-expanded={!!l.open}
          onClick={() => onChange({ open: !l.open })}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton size="sm" variant="ghost" icon={<Ellipsis />} aria-label={`Actions de la ligne ${i + 1}`} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem icon={<Copy />} onSelect={onDuplicate}>
              Dupliquer la ligne
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ArrowUp />} disabled={i === 0} onSelect={() => onMove(-1)}>
              Monter
            </DropdownMenuItem>
            <DropdownMenuItem icon={<ArrowDown />} disabled={i === total - 1} onSelect={() => onMove(1)}>
              Descendre
            </DropdownMenuItem>
            {!l.articleId && l.label.trim() && num(l.unitPrice) > 0 && (
              <DropdownMenuItem icon={<BookmarkPlus />} onSelect={onSaveArticle}>
                Enregistrer comme article
              </DropdownMenuItem>
            )}
            <div role="separator" className="-mx-2 my-2 h-px bg-border" />
            <DropdownMenuItem icon={<Trash2 />} tone="destructive" onSelect={onRemove}>
              Supprimer la ligne
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {!l.open && extras.length > 0 && <p className="-mt-1 px-1 text-body-xs text-muted-foreground">{extras.join(" · ")}</p>}
      {l.open && (
        <div className="grid grid-cols-2 gap-3 px-1 pb-1">
          <Field label="Description">
            <Textarea rows={2} value={l.description} onChange={(e) => onChange({ description: e.target.value })} placeholder="Détail imprimé sous la désignation" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Unité">
              <Input value={l.unit} onChange={(e) => onChange({ unit: e.target.value })} placeholder="jour, heure…" />
            </Field>
            <Field label="Remise">
              <Input inputMode="decimal" append="%" value={l.discount} onChange={(e) => onChange({ discount: e.target.value })} />
            </Field>
          </div>
          <Field label="TVA de la ligne">
            <Select value={l.kind === "disbursement" ? NO_VAT : l.vat} onValueChange={(v) => onChange({ vat: v })} disabled={l.kind === "disbursement"}>
              <SelectItem value={DOC_VAT}>Comme le document{docVat ? ` (${String(docVat).replace(".", ",")} %)` : " (non applicable)"}</SelectItem>
              {VAT_OPTIONS.filter((o) => o.value !== NO_VAT).map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
              <SelectItem value={NO_VAT}>Sans TVA</SelectItem>
            </Select>
          </Field>
          <Field label="Type">
            <Select value={l.kind} onValueChange={(v) => onChange({ kind: v as LineKind })}>
              {(Object.keys(KIND_LABEL) as LineKind[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {KIND_LABEL[k]}
                  {k === "disbursement" ? " (refacturé à l’identique, hors TVA)" : ""}
                </SelectItem>
              ))}
            </Select>
          </Field>
        </div>
      )}
    </div>
  );
}

function OptionButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button variant="outline" size="xs" iconLeft={<Plus />} onClick={onClick}>
      {children}
    </Button>
  );
}

function Block({ n, title, error, children }: { n: number; title: string; error?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-3 text-heading-sm text-foreground">
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-full text-label-sm",
            error ? "bg-destructive-soft text-destructive-soft-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {n}
        </span>
        {title}
      </h2>
      {error && <Alert tone="destructive" title={error} />}
      {children}
    </section>
  );
}
