"use client";

import { useState } from "react";
import { Check, Link2, Mail, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { accountName, contactName, docType, DOC_LABEL, remainingDue } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import { PAYMENT_METHODS, type Invoice, type PaymentMethod } from "../../_data/types";
import { Chips } from "../../_ui/chips";
import { useIssuer } from "./invoice-preview";

const num = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));
const fr = (n: number) => String(n).replace(".", ",");
const today = () => new Date().toISOString().slice(0, 10);

/**
 * Encaisser une facture. Abby propose d'abord les virements reçus qui correspondent (même montant, pas encore
 * rapprochés) : un clic les lie. Sinon, paiement saisi à la main (chèque, espèces…), éventuellement partiel.
 */
export function PaymentDialog({ doc, open, onOpenChange }: { doc: Invoice; open: boolean; onOpenChange: (o: boolean) => void }) {
  const db = useDb();
  const due = remainingDue(doc);
  const [amount, setAmount] = useState(fr(due));
  const [date, setDate] = useState(today());
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [txId, setTxId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const client = contactName(db, doc.clientId).toLowerCase().split(" ")[0];
  const candidates = db.transactions
    .filter((t) => t.status === "booked" && t.amount > 0 && !t.invoiceId)
    .map((t) => ({ t, score: (Math.abs(t.amount - due) < 0.01 ? 2 : 0) + (t.label.toLowerCase().includes(client) ? 1 : 0) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || b.t.date.localeCompare(a.t.date))
    .slice(0, 3);

  const submit = async () => {
    const value = num(amount);
    if (!(value > 0)) return;
    setBusy(true);
    const res = await actions.addPayment(doc.id, { amount: value, date: new Date(`${date}T12:00:00`).toISOString(), method, txId });
    setBusy(false);
    if (res !== null) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Enregistrer un paiement</DialogTitle>
        <DialogDescription>
          {doc.number} · {contactName(db, doc.clientId)} · reste dû {formatAmount(due)}
        </DialogDescription>
        <DialogBody className="gap-5">
          {candidates.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-label-md text-foreground">Virements reçus qui correspondent</p>
              {candidates.map(({ t }) => {
                const on = txId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setTxId(on ? undefined : t.id);
                      if (!on) {
                        setAmount(fr(Math.min(t.amount, due)));
                        setDate(t.date.slice(0, 10));
                        setMethod("transfer");
                      }
                    }}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-left outline-none inset-ring transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring",
                      on ? "bg-muted inset-ring-2 inset-ring-primary" : "inset-ring-border hover:bg-card-hover",
                    )}
                  >
                    <Link2 aria-hidden className="icon-sm text-muted-foreground" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-label-md text-foreground">{t.label}</span>
                      <span className="text-body-xs text-muted-foreground">
                        {formatDate(t.date)} · {accountName(db, t.accountId)}
                      </span>
                    </span>
                    <span className="text-label-md tabular-nums text-foreground">{formatAmount(t.amount)}</span>
                    {on && <Check aria-hidden className="icon-sm text-primary" />}
                  </button>
                );
              })}
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Montant">
              <Input inputMode="decimal" append="€" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <Field label="Date">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </div>
          <Field label="Moyen de paiement">
            <Select value={method} onValueChange={(v) => setMethod(v as PaymentMethod)} disabled={!!txId}>
              {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((m) => (
                <SelectItem key={m} value={m}>
                  {PAYMENT_METHODS[m]}
                </SelectItem>
              ))}
            </Select>
          </Field>
          {num(amount) > 0 && num(amount) < due - 0.01 && (
            <p className="text-body-sm text-muted-foreground">
              Paiement partiel : il restera {formatAmount(due - num(amount))} à encaisser.
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button loading={busy} onClick={submit}>
            {txId ? "Rapprocher le virement" : "Enregistrer le paiement"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Facture d'acompte sur un devis signé : un pourcentage courant en un clic, ou un montant libre. */
export function DepositDialog({
  quote,
  open,
  onOpenChange,
  onCreated,
}: {
  quote: Invoice;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: (id: string) => void;
}) {
  const [choice, setChoice] = useState("30");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const percent = choice === "custom" ? undefined : Number(choice);
  const value = percent ? (quote.amountTTC * percent) / 100 : num(amount);

  const submit = async () => {
    if (!(value > 0)) return;
    setBusy(true);
    const res = await actions.quoteDeposit(quote.id, percent ? { percent } : { amount: value });
    setBusy(false);
    if (res) onCreated(res.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Facturer un acompte</DialogTitle>
        <DialogDescription>
          Sur le devis {quote.number} ({formatAmount(quote.amountTTC)} TTC). Il sera déduit de la facture finale.
        </DialogDescription>
        <DialogBody className="gap-4">
          <Chips
            legend="Montant de l’acompte"
            options={[
              { value: "30", label: "30 %" },
              { value: "40", label: "40 %" },
              { value: "50", label: "50 %" },
              { value: "custom", label: "Autre montant" },
            ]}
            value={choice}
            onChange={setChoice}
          />
          {choice === "custom" && (
            <Field label="Montant TTC">
              <Input autoFocus inputMode="decimal" append="€" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
          )}
          <p className="text-body-sm text-muted-foreground">
            Acompte de <span className="text-label-md text-foreground">{formatAmount(value || 0)}</span> TTC, à régler sous 7 jours.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button loading={busy} onClick={submit}>
            Préparer la facture d’acompte
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Avoir sur une facture finalisée. Total : il reprend toutes les lignes et annule la facture. Partiel : un
 * geste commercial ou une ligne à rembourser. Dans les deux cas l'avoir s'ouvre dans l'éditeur pour vérification.
 */
export function CreditDialog({
  doc,
  open,
  onOpenChange,
  onCreated,
  correcting,
}: {
  doc: Invoice;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: (id: string) => void;
  /** Corriger une facture : avoir total, puis une copie en brouillon à modifier. */
  correcting?: boolean;
}) {
  const [mode, setMode] = useState<"full" | "partial">("full");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    const res = await actions.creditInvoice(doc.id, correcting ? "full" : mode);
    if (res && correcting) {
      await actions.sendInvoice(res.id, "Avoir émis");
      const copy = await actions.duplicateInvoice(doc.id);
      setBusy(false);
      if (copy) onCreated(copy.id);
      return;
    }
    setBusy(false);
    if (res) onCreated(res.id);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{correcting ? `Corriger ${doc.number}` : `Faire un avoir sur ${doc.number}`}</DialogTitle>
        <DialogDescription>
          {correcting
            ? "Une facture finalisée ne se modifie plus. Abby émet un avoir qui l’annule, puis ouvre une copie en brouillon que vous corrigez et renvoyez."
            : "L’avoir annule tout ou partie de la facture. Il reçoit son propre numéro et part chez votre client."}
        </DialogDescription>
        {!correcting && (
          <DialogBody>
            <Chips
              legend="Type d’avoir"
              options={[
                { value: "full", label: `Total (${formatAmount(doc.amountTTC)})` },
                { value: "partial", label: "Partiel" },
              ]}
              value={mode}
              onChange={setMode}
            />
          </DialogBody>
        )}
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button loading={busy} onClick={submit}>
            {correcting ? "Annuler et corriger" : "Préparer l’avoir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Le contenu d'un e-mail d'envoi : destinataires, objet, message (modèles des réglages, variables remplacées),
 * pièce jointe. Partagé entre l'envoi depuis l'éditeur, le renvoi et la relance.
 */
export function useEmailDraft(
  doc: Pick<Invoice, "type" | "number" | "amountTTC" | "dueDate">,
  clientEmail?: string,
  number?: string,
  opts: { clientName?: string; template?: "invoice" | "quote" | "credit" | "reminder" } = {},
) {
  const db = useDb();
  const issuer = useIssuer();
  const type = docType(doc as Invoice);
  const tpl = db.settings.emails[opts.template ?? (type === "quote" ? "quote" : type === "credit" ? "credit" : "invoice")];
  const ref = number ?? doc.number ?? "";
  const fill = (txt: string, clientName = opts.clientName ?? "", num = ref) =>
    txt
      .replaceAll("{numero}", num)
      .replaceAll("{entreprise}", issuer.name)
      .replaceAll("{client}", clientName)
      .replaceAll("{montant}", formatAmount(doc.amountTTC))
      .replaceAll("{echeance}", doc.dueDate ? formatDate(doc.dueDate) : "l’échéance")
      .replaceAll("{signature}", db.settings.signature ?? "")
      .replace("Bonjour ,", "Bonjour,")
      .replace(/ {2,}/g, " ");
  const [to, setTo] = useState(clientEmail ?? "");
  const [cc, setCc] = useState("");
  const [subject, setSubject] = useState(fill(tpl.subject));
  const [message, setMessage] = useState(fill(tpl.body));
  /** Recalcule le message au moment d'écrire (client choisi entre-temps, numéro connu). */
  const prepare = (clientName?: string, email?: string, num?: string) => {
    setSubject(fill(tpl.subject, clientName, num));
    setMessage(fill(tpl.body, clientName, num));
    if (!to && email) setTo(email);
  };
  return { to, setTo, cc, setCc, subject, setSubject, message, setMessage, prepare, recipients: [to, ...cc.split(",")].map((s) => s.trim()).filter(Boolean) };
}

export function EmailFields({ draft, attachment }: { draft: ReturnType<typeof useEmailDraft>; attachment: string }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="À">
          <Input iconLeft={<Mail />} type="email" value={draft.to} onChange={(e) => draft.setTo(e.target.value)} placeholder="client@exemple.fr" />
        </Field>
        <Field label="Copie" hint="Facultatif, séparées par des virgules">
          <Input value={draft.cc} onChange={(e) => draft.setCc(e.target.value)} />
        </Field>
      </div>
      <Field label="Objet">
        <Input value={draft.subject} onChange={(e) => draft.setSubject(e.target.value)} />
      </Field>
      <Field label="Message">
        <Textarea rows={6} value={draft.message} onChange={(e) => draft.setMessage(e.target.value)} />
      </Field>
      <p className="flex items-center gap-2 text-body-sm text-muted-foreground">
        <Paperclip aria-hidden className="icon-sm" /> {attachment}
      </p>
    </div>
  );
}

/** Renvoyer un document déjà finalisé par e-mail. */
export function ResendDialog({ doc, open, onOpenChange, reminder }: { doc: Invoice; open: boolean; onOpenChange: (o: boolean) => void; reminder?: boolean }) {
  const db = useDb();
  const client = db.contacts.find((c) => c.id === doc.clientId);
  const draft = useEmailDraft(doc, client?.email, undefined, { clientName: client?.name, template: reminder ? "reminder" : undefined });
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogTitle>{reminder ? "Relancer votre client" : "Envoyer par e-mail"}</DialogTitle>
        <DialogDescription>
          {DOC_LABEL[docType(doc)]} {doc.number} · {client?.name}
        </DialogDescription>
        <DialogBody>
          <EmailFields draft={draft} attachment={`${doc.number}.pdf`} />
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            iconLeft={<Mail />}
            loading={busy}
            disabled={!draft.to.trim()}
            onClick={async () => {
              setBusy(true);
              const ok = reminder ? await actions.remindInvoice(doc.id, draft.recipients) : await actions.resendInvoice(doc.id, draft.recipients);
              setBusy(false);
              if (ok !== null) onOpenChange(false);
            }}
          >
            Envoyer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
