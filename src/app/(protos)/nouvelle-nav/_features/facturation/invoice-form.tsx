"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { formatAmount, maskIban } from "../../_data/format";
import { actions, useDb } from "../../_data/store";
import type { Invoice, InvoiceLine } from "../../_data/types";
import { routes } from "../../_layout/routes";

type LineDraft = { label: string; quantity: string; unitPrice: string };
const NO_RIB = "none";

const in30 = () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

/** Création ou modification d'un brouillon : client, lignes, échéance, compte de réception, puis « Envoyer ». */
export function InvoiceForm({ invoice }: { invoice?: Invoice }) {
  const db = useDb();
  const router = useRouter();
  const clients = db.contacts.filter((c) => c.kind === "client");
  const ribAccounts = db.accounts.filter((a) => a.iban);

  const [clientId, setClientId] = useState(invoice?.clientId ?? "");
  const [lines, setLines] = useState<LineDraft[]>(
    invoice?.lines.map((l) => ({ label: l.label, quantity: String(l.quantity), unitPrice: String(l.unitPrice) })) ?? [
      { label: "", quantity: "1", unitPrice: "" },
    ],
  );
  const [dueDate, setDueDate] = useState(invoice?.dueDate?.slice(0, 10) ?? in30());
  const [account, setAccount] = useState(invoice ? (invoice.receivingAccountId ?? NO_RIB) : (ribAccounts[0]?.id ?? NO_RIB));
  const [busy, setBusy] = useState<"save" | "send" | null>(null);
  const [tried, setTried] = useState(false);

  const parsed: InvoiceLine[] = lines
    .map((l) => ({ label: l.label.trim(), quantity: Number(l.quantity.replace(",", ".")), unitPrice: Number(l.unitPrice.replace(",", ".")) }))
    .filter((l) => l.label && l.quantity > 0 && l.unitPrice > 0);
  const total = parsed.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
  const valid = !!clientId && parsed.length > 0;

  const update = (i: number, patch: Partial<LineDraft>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const save = async (andSend: boolean) => {
    setTried(true);
    if (!valid) return;
    setBusy(andSend ? "send" : "save");
    const input = {
      clientId,
      lines: parsed,
      dueDate: new Date(`${dueDate}T12:00:00`).toISOString(),
      receivingAccountId: account === NO_RIB ? undefined : account,
    };
    const res = invoice ? await actions.updateInvoice(invoice.id, input) : await actions.createInvoice(input);
    if (res && andSend) await actions.sendInvoice(res.id);
    setBusy(null);
    if (res) router.push(routes.facture(res.id));
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Client et paiement</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <Field label="Client" required error={tried && !clientId ? "Choisis un client" : undefined}>
            <Select value={clientId} onValueChange={setClientId} placeholder="Choisir un client">
              {clients.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </Select>
          </Field>
          <Field label="Échéance">
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
          <Field
            label="Compte de réception"
            className="col-span-2"
            hint="Le RIB imprimé sur la facture. Le paiement arrivera sur ce compte."
          >
            <Select value={account} onValueChange={setAccount}>
              {ribAccounts.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name} · {maskIban(a.iban)}
                </SelectItem>
              ))}
              <SelectItem value={NO_RIB}>Sans RIB (suivi dans la saisie manuelle)</SelectItem>
            </Select>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lignes</CardTitle>
        </CardHeader>
        <CardContent className="gap-3">
          <div className="grid grid-cols-[minmax(0,1fr)_6rem_9rem_2.5rem] gap-3 text-label-sm text-muted-foreground">
            <span>Désignation</span>
            <span>Quantité</span>
            <span>Prix unitaire TTC</span>
            <span />
          </div>
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_6rem_9rem_2.5rem] items-center gap-3">
              <Input
                aria-label="Désignation"
                placeholder="Journée de développement"
                value={l.label}
                list="articles"
                onChange={(e) => {
                  const art = db.articles.find((a) => a.name === e.target.value);
                  update(i, { label: e.target.value, ...(art && !l.unitPrice ? { unitPrice: String(art.unitPrice) } : {}) });
                }}
              />
              <Input aria-label="Quantité" inputMode="decimal" value={l.quantity} onChange={(e) => update(i, { quantity: e.target.value })} />
              <Input aria-label="Prix unitaire" inputMode="decimal" append="€" value={l.unitPrice} onChange={(e) => update(i, { unitPrice: e.target.value })} />
              <IconButton
                icon={<Trash2 />}
                size="sm"
                aria-label="Supprimer la ligne"
                disabled={lines.length === 1}
                onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
              />
            </div>
          ))}
          <datalist id="articles">
            {db.articles.map((a) => (
              <option key={a.id} value={a.name} />
            ))}
          </datalist>
          {tried && !parsed.length && <p className="text-body-sm text-destructive">Ajoute au moins une ligne complète.</p>}
          <div className="flex items-center justify-between pt-2">
            <Button variant="ghost" size="sm" iconLeft={<Plus />} onClick={() => setLines((ls) => [...ls, { label: "", quantity: "1", unitPrice: "" }])}>
              Ajouter une ligne
            </Button>
            <span className="text-heading-sm tabular-nums text-foreground">Total TTC {formatAmount(total)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="secondary" loading={busy === "save"} disabled={!!busy} onClick={() => save(false)}>
          Enregistrer le brouillon
        </Button>
        <Button iconLeft={<Send />} loading={busy === "send"} disabled={!!busy} onClick={() => save(true)}>
          Envoyer
        </Button>
      </div>
    </div>
  );
}
