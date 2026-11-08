"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, FlaskConical, Plus, Trash2, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate, maskIban } from "../../_data/format";
import { defaultVatRate, invoiceTotals } from "../../_data/selectors";
import { actions, useDb, type InvoiceInput } from "../../_data/store";
import type { Invoice, InvoiceLine } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { Chips } from "../../_ui/chips";
import { ClientSection } from "./client-section";
import { InvoicePreview, termLabel } from "./invoice-preview";

type LineDraft = { label: string; quantity: string; unitPrice: string };
const NO_VAT = "none";
const NO_RIB = "none";
const TERMS = [0, 15, 30, 45] as const;
const VAT_OPTIONS = [
  { value: "20", label: "TVA 20 %" },
  { value: "10", label: "TVA 10 %" },
  { value: "5.5", label: "TVA 5,5 %" },
  { value: NO_VAT, label: "TVA non applicable (art. 293 B du CGI)" },
];

const num = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
const fr = (n: number) => String(n).replace(".", ",");
const emptyLine = (): LineDraft => ({ label: "", quantity: "1", unitPrice: "" });

/**
 * Création et modification d'une facture, en plein écran : le formulaire à gauche, la facture à droite.
 * - trois blocs dans l'ordre de la facture : Client, Prestations, Paiement ;
 * - les choix les plus fréquents en un clic (articles enregistrés, délai de paiement) ;
 * - le brouillon s'enregistre tout seul dès qu'un client est choisi : plus de bouton « Brouillon » à penser ;
 * - « Finaliser » ouvre un récapitulatif avant l'envoi (la facture ne se modifie plus ensuite).
 */
export function InvoiceEditor({ invoice }: { invoice?: Invoice }) {
  const db = useDb();
  const router = useRouter();
  const test = db.billingMode === "test";
  const ribAccounts = db.accounts.filter((a) => a.iban);

  const [draftId, setDraftId] = useState(invoice?.id);
  const [clientId, setClientId] = useState(invoice?.clientId ?? "");
  const [lines, setLines] = useState<LineDraft[]>(
    invoice?.lines.length
      ? invoice.lines.map((l) => ({ label: l.label, quantity: fr(l.quantity), unitPrice: fr(l.unitPrice) }))
      : [emptyLine()],
  );
  const [vat, setVat] = useState(() => {
    const rate = invoice ? invoice.vatRate : defaultVatRate(db);
    return rate ? String(rate) : NO_VAT;
  });
  const [term, setTerm] = useState<number>(invoice?.paymentTermDays ?? 30);
  const [account, setAccount] = useState(invoice ? (invoice.receivingAccountId ?? NO_RIB) : (ribAccounts[0]?.id ?? NO_RIB));
  const [note, setNote] = useState(invoice?.note ?? "");
  const [showNote, setShowNote] = useState(!!invoice?.note);

  const [today] = useState(() => new Date());
  const [save, setSave] = useState<"idle" | "saving" | "saved">(invoice ? "saved" : "idle");
  const [tried, setTried] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState<{ id: string; number: string } | null>(null);

  const client = db.contacts.find((c) => c.id === clientId);
  const vatRate = vat === NO_VAT ? undefined : Number(vat);
  const parsed: InvoiceLine[] = lines
    .filter((l) => l.label.trim() || l.unitPrice)
    .map((l) => ({ label: l.label.trim(), quantity: num(l.quantity) || 0, unitPrice: num(l.unitPrice) || 0 }));
  const complete = parsed.filter((l) => l.label && l.quantity > 0 && l.unitPrice > 0);
  const totals = invoiceTotals(parsed, vatRate);
  const receiving = db.accounts.find((a) => a.id === account);

  // Ce qui bloque la finalisation, affiché au bon endroit quand on essaie.
  const problems = {
    client: !clientId ? "Choisis ou ajoute un client." : !client?.address ? "Ajoute l’adresse de ton client : elle est obligatoire sur une facture." : undefined,
    lines: complete.length === 0 ? "Ajoute au moins une prestation avec un prix." : complete.length < parsed.length ? "Complète ou supprime les lignes sans désignation ou sans prix." : undefined,
  };
  const ready = !problems.client && !problems.lines;

  // ——— Enregistrement automatique du brouillon ———
  const payload: InvoiceInput = {
    clientId,
    lines: parsed,
    vatRate: vatRate ?? null,
    paymentTermDays: term,
    receivingAccountId: account === NO_RIB ? null : account,
    note: note.trim(),
  };
  // Clé stable du contenu : l'enregistrement automatique ne repart que quand quelque chose change vraiment.
  const payloadKey = JSON.stringify(payload);
  const lastSaved = useRef(invoice ? payloadKey : "");
  const saving = useRef<Promise<string | undefined> | null>(null);

  const persist = async (): Promise<string | undefined> => {
    if (!clientId) return draftId;
    const json = payloadKey;
    if (json === lastSaved.current && draftId) return draftId;
    setSave("saving");
    const res = draftId
      ? await actions.updateInvoice(draftId, payload, { silent: true })
      : await actions.createInvoice(payload, { silent: true });
    if (!res) {
      setSave("idle");
      return draftId;
    }
    lastSaved.current = json;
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

  const close = async () => {
    const id = await flush();
    router.push(id ? `${routes.facturation}?filtre=draft` : routes.facturation);
  };

  const finalize = async () => {
    setTried(true);
    if (!ready) return;
    await flush();
    setConfirm(true);
  };

  const send = async () => {
    const id = await flush();
    if (!id) return;
    const res = await actions.sendInvoice(id, test ? "Facture test finalisée" : "Facture envoyée");
    if (!res) return;
    // Le succès remplace le récapitulatif dans la même fenêtre : pas deux fenêtres l'une sur l'autre.
    setDone({ id, number: res.number });
    setTimeout(() => router.push(`${routes.facturation}?facture=${id}`), 1600);
  };

  const updateLine = (i: number, patch: Partial<LineDraft>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const addArticle = (name: string, price: number) =>
    setLines((ls) => {
      // Le même article une deuxième fois : on augmente la quantité au lieu de dupliquer la ligne.
      const same = ls.findIndex((l) => l.label.trim() === name && num(l.unitPrice) === price);
      if (same >= 0) return ls.map((l, j) => (j === same ? { ...l, quantity: fr((num(l.quantity) || 0) + 1) } : l));
      const item = { label: name, quantity: "1", unitPrice: fr(price) };
      // Remplace la ligne vide de départ plutôt que d'en ajouter une deuxième.
      const emptyAt = ls.findIndex((l) => !l.label.trim() && !l.unitPrice);
      return emptyAt >= 0 ? ls.map((l, j) => (j === emptyAt ? item : l)) : [...ls, item];
    });

  const dueOn = new Date(today.getTime() + term * 86_400_000).toISOString();

  return (
    <div className="fixed inset-0 z-overlay flex flex-col bg-canvas">
      {test && (
        <div className="flex items-center justify-center gap-2 bg-success-soft px-4 py-2 text-body-sm text-success-soft-foreground">
          <FlaskConical aria-hidden className="icon-sm" />
          <span>
            <strong className="text-label-md">Tu es en mode test.</strong> Tes factures ne sont pas envoyées à tes clients.
          </span>
        </div>
      )}

      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-background px-6">
        <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Fermer" onClick={close} />
        <h1 className="text-heading-sm text-foreground">
          {invoice ? "Brouillon de facture" : test ? "Nouvelle facture test" : "Nouvelle facture"}
        </h1>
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
          {save === "idle" && !clientId && "Le brouillon s’enregistre dès que tu choisis un client"}
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Formulaire */}
        <div className="flex w-[560px] shrink-0 flex-col overflow-y-auto border-r border-border bg-background">
          <div className="flex flex-col gap-8 px-8 py-8">
            <Block n={1} title="Client" error={tried ? problems.client : undefined}>
              <ClientSection clientId={clientId} onChange={setClientId} invalid={tried && !!problems.client} />
            </Block>

            <Block n={2} title="Prestations" error={tried ? problems.lines : undefined}>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_7.5rem_2rem] gap-2 text-label-sm text-muted-foreground">
                  <span>Désignation</span>
                  <span>Qté</span>
                  <span>Prix unitaire {vatRate ? "HT" : ""}</span>
                  <span />
                </div>
                {lines.map((l, i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,1fr)_4.5rem_7.5rem_2rem] items-center gap-2">
                    <Input
                      aria-label={`Désignation, ligne ${i + 1}`}
                      placeholder="Ce que tu factures"
                      value={l.label}
                      list="invoice-articles"
                      invalid={tried && !!l.unitPrice && !l.label.trim()}
                      onChange={(e) => {
                        const art = db.articles.find((a) => a.name === e.target.value);
                        updateLine(i, { label: e.target.value, ...(art && !l.unitPrice ? { unitPrice: fr(art.unitPrice) } : {}) });
                      }}
                    />
                    <Input
                      aria-label={`Quantité, ligne ${i + 1}`}
                      inputMode="decimal"
                      value={l.quantity}
                      onChange={(e) => updateLine(i, { quantity: e.target.value })}
                    />
                    <Input
                      aria-label={`Prix unitaire, ligne ${i + 1}`}
                      inputMode="decimal"
                      append="€"
                      value={l.unitPrice}
                      invalid={tried && !!l.label.trim() && !(num(l.unitPrice) > 0)}
                      onChange={(e) => updateLine(i, { unitPrice: e.target.value })}
                    />
                    <IconButton
                      icon={<Trash2 />}
                      size="sm"
                      variant="ghost"
                      aria-label={`Supprimer la ligne ${i + 1}`}
                      disabled={lines.length === 1 && !l.label && !l.unitPrice}
                      onClick={() => setLines((ls) => (ls.length === 1 ? [emptyLine()] : ls.filter((_, j) => j !== i)))}
                    />
                  </div>
                ))}
                <datalist id="invoice-articles">
                  {db.articles.map((a) => (
                    <option key={a.id} value={a.name} />
                  ))}
                </datalist>
                <Button
                  variant="ghost"
                  size="sm"
                  className="self-start"
                  iconLeft={<Plus />}
                  onClick={() => setLines((ls) => [...ls, emptyLine()])}
                >
                  Ajouter une ligne
                </Button>
              </div>

              {db.articles.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-label-sm text-muted-foreground">Tes articles, en un clic</p>
                  <div className="flex flex-wrap gap-2">
                    {db.articles.map((a) => (
                      <Button key={a.id} variant="outline" size="xs" iconLeft={<Plus />} onClick={() => addArticle(a.name, a.unitPrice)}>
                        {a.name} · {formatAmount(a.unitPrice)}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4">
                <Field label="TVA">
                  <Select value={vat} onValueChange={setVat} aria-label="TVA">
                    {VAT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </Select>
                </Field>
                <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-body-sm">
                  {vatRate ? (
                    <>
                      <dt className="text-muted-foreground">Total HT</dt>
                      <dd className="text-right tabular-nums">{formatAmount(totals.ht)}</dd>
                      <dt className="text-muted-foreground">TVA</dt>
                      <dd className="text-right tabular-nums">{formatAmount(totals.vat)}</dd>
                    </>
                  ) : null}
                  <dt className="text-label-md text-foreground">Total {vatRate ? "TTC" : ""}</dt>
                  <dd className="text-right text-heading-sm tabular-nums text-foreground">{formatAmount(totals.ttc)}</dd>
                </dl>
              </div>
            </Block>

            <Block n={3} title="Paiement">
              <div className="flex flex-col gap-2">
                <p className="text-label-md text-foreground">Délai de paiement</p>
                <Chips
                  legend="Délai de paiement"
                  options={TERMS.map((d) => ({ value: String(d), label: termLabel(d) }))}
                  value={String(term)}
                  onChange={(v) => setTerm(Number(v))}
                />
                <p className="text-body-xs text-muted-foreground">
                  {term === 0
                    ? "Ton client paie dès réception de la facture."
                    : `Échéance le ${formatDate(dueOn)} si tu finalises aujourd’hui.`}
                </p>
              </div>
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
              {showNote ? (
                <Field label="Message sur la facture" hint="Facultatif. Par exemple : la référence de commande de ton client.">
                  <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Merci pour ta confiance !" />
                </Field>
              ) : (
                <Button variant="ghost" size="sm" className="self-start" iconLeft={<Plus />} onClick={() => setShowNote(true)}>
                  Ajouter un message
                </Button>
              )}
            </Block>
          </div>
        </div>

        {/* Aperçu */}
        <div className="min-w-0 flex-1 overflow-y-auto bg-surface-subtle px-10 py-8">
          <InvoicePreview
            number={invoice?.number}
            client={client}
            lines={parsed}
            vatRate={vatRate}
            term={term}
            account={receiving}
            note={note.trim()}
            test={test}
          />
        </div>
      </div>

      <footer className="flex h-18 shrink-0 items-center gap-4 border-t border-border bg-background px-6">
        <p className="text-body-sm text-muted-foreground">
          Total {vatRate ? "TTC" : ""}{" "}
          <span className="text-heading-sm tabular-nums text-foreground">{formatAmount(totals.ttc)}</span>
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
            Finaliser
          </Button>
        </div>
      </footer>

      <Dialog open={confirm || !!done} onOpenChange={(o) => !done && setConfirm(o)}>
        <DialogContent>
          {done ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <DecorativeIcon icon={<Check />} tone="primary" size="lg" />
              <DialogTitle>{test ? "Bravo, ta facture test est finalisée !" : `Facture ${done.number} envoyée`}</DialogTitle>
              <DialogDescription>
                {test ? "Elle apparaît dans ta liste, avec le bandeau mode test." : "Abby suit son paiement et te prévient à chaque étape."}
              </DialogDescription>
            </div>
          ) : (
            <>
              <DialogTitle>{test ? "Finaliser la facture test ?" : "Finaliser et envoyer la facture ?"}</DialogTitle>
              <DialogDescription>
                {test
                  ? "Elle reçoit un numéro, comme une vraie facture. Elle n’est pas envoyée à ton client."
                  : "Elle reçoit son numéro et ne se modifie plus : pour la corriger ensuite, tu feras un avoir."}
              </DialogDescription>
              <DialogBody>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl bg-muted p-4 text-body-sm">
                  <dt className="text-muted-foreground">Client</dt>
                  <dd className="text-foreground">{client?.name}</dd>
                  <dt className="text-muted-foreground">Montant</dt>
                  <dd className="text-label-md text-foreground tabular-nums">
                    {formatAmount(totals.ttc)} {vatRate ? "TTC" : ""}
                  </dd>
                  <dt className="text-muted-foreground">Échéance</dt>
                  <dd className="text-foreground">{term === 0 ? "À réception" : formatDate(dueOn)}</dd>
                  <dt className="text-muted-foreground">Envoi</dt>
                  <dd className="text-foreground">
                    {test
                      ? "Aucun (mode test)"
                      : `Par la facturation électronique, avec une copie par e-mail${client?.email ? ` à ${client.email}` : ""}`}
                  </dd>
                </dl>
              </DialogBody>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setConfirm(false)}>
                  Revenir
                </Button>
                <Button iconLeft={<Check />} onClick={send}>
                  {test ? "Finaliser" : "Finaliser et envoyer"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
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
