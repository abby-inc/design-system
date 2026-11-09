"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Ban, Download, MessageSquareWarning, Paperclip, ReceiptText, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Picto } from "@/components/ui/picto";
import { Select, SelectItem } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { formatAmount, formatDate } from "../../_data/format";
import { contactName } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import type { ReceivedInvoice, ReceivedStatus } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { Chips } from "../../_ui/chips";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { ProtoTimeline } from "../../_ui/timeline";

// Textes officiels des statuts de réception (repris du produit actuel).
const STATUS: Record<ReceivedStatus, { label: string; tone: "info" | "success" | "destructive" | "warning"; help: string }> = {
  received: { label: "Reçue", tone: "info", help: "Cette facture est à votre disposition. Vous n’avez aucune action à faire pour l’accepter." },
  paid: { label: "Payée", tone: "success", help: "Vous avez réglé cette facture : elle sert de justificatif à votre paiement." },
  refused: { label: "Refusée", tone: "destructive", help: "Vous avez refusé cette facture pour un motif sérieux. Elle est définitivement annulée." },
  disputed: { label: "Contestée", tone: "warning", help: "Vous avez demandé une correction à votre fournisseur. Il doit vous envoyer un avoir ou une facture rectificative." },
  undelivered: { label: "Non délivrée", tone: "warning", help: "Elle n’a pas été validée pour un motif technique. Votre fournisseur doit la corriger, puis la renvoyer." },
};

// Motifs de refus de la norme (AFNOR XP Z12-012), en clair.
const REFUSAL_REASONS = [
  "Facture en double",
  "Je ne suis pas le bon destinataire",
  "Fournisseur inconnu",
  "Montant manifestement erroné",
  "Commande ou prestation inexistante",
];
const DISPUTE_REASONS = ["Prix ou quantité différents de la commande", "Prestation incomplète ou non conforme", "Remise non appliquée", "Mentions ou TVA incorrectes"];

export function ReceivedBadge({ status }: { status: ReceivedStatus }) {
  return (
    <Badge variant="soft" tone={STATUS[status].tone} size="sm">
      {STATUS[status].label}
    </Badge>
  );
}

/**
 * Dossier « Factures reçues » de Documents. Une facture reçue est d'abord jointe comme justificatif à la
 * transaction qui la paie ; ce dossier les range toutes, et garde celles qui attendent encore leur paiement.
 */
export function ReceivedInvoices({ onActivate }: { onActivate: () => void }) {
  const db = useDb();
  const [filter, setFilter] = useState<"all" | "unpaid" | "attached">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const list = db.received
    .filter((r) => (filter === "unpaid" ? r.status === "received" : filter === "attached" ? !!r.txId : true))
    .sort((a, b) => b.date.localeCompare(a.date));
  const opened = db.received.find((r) => r.id === openId) ?? null;

  if (db.einvoicing.mandate !== "signed") {
    return (
      <Empty variant="outline" className="py-14">
        <EmptyMedia>
          <Picto name="mail" color="cyan" size="md" />
        </EmptyMedia>
        <EmptyContent>
          <EmptyTitle>Recevez vos factures fournisseurs dans Abby</EmptyTitle>
          <EmptyDescription>
            Depuis septembre 2026, vos fournisseurs vous envoient leurs factures par la facturation électronique. Désignez Abby comme plateforme :
            chaque facture reçue est jointe à la transaction qui la paie.
          </EmptyDescription>
        </EmptyContent>
        <EmptyActions>
          <Button onClick={onActivate}>Activer la réception</Button>
        </EmptyActions>
      </Empty>
    );
  }

  return (
    <>
      {db.einvoicing.platformDown && (
        <Alert
          tone="warning"
          icon={<TriangleAlert />}
          title="La plateforme de facturation électronique est momentanément indisponible"
          description="Les factures envoyées pendant l’interruption vous parviendront dès son retour. Rien n’est perdu."
        />
      )}
      {db.einvoicing.directory !== "registered" && (
        <Alert
          tone="info"
          title="Vous n’êtes pas encore inscrit à l’annuaire"
          description="Sans inscription, vos fournisseurs ne savent pas à quelle plateforme envoyer vos factures."
          action={
            <Button variant="outline" size="sm" onClick={onActivate}>
              S’inscrire
            </Button>
          }
        />
      )}
      <div className="flex items-center gap-3">
        <div className="w-60">
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)} aria-label="Filtrer les factures reçues">
            <SelectItem value="all">Toutes ({db.received.length})</SelectItem>
            <SelectItem value="unpaid">À payer ({db.received.filter((r) => r.status === "received").length})</SelectItem>
            <SelectItem value="attached">Jointes à une transaction</SelectItem>
          </Select>
        </div>
        <p className="ml-auto text-body-sm text-muted-foreground">Adresse de réception : {db.einvoicing.address ?? "—"}</p>
      </div>
      {list.length === 0 ? (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyDescription>Aucune facture reçue pour l’instant.</EmptyDescription>
          </EmptyContent>
        </Empty>
      ) : (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Fournisseur</ProtoTh>
              <ProtoTh>Numéro</ProtoTh>
              <ProtoTh>Reçue le</ProtoTh>
              <ProtoTh>Paiement</ProtoTh>
              <ProtoTh align="right">Montant TTC</ProtoTh>
              <ProtoTh>Statut</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => {
              const tx = db.transactions.find((t) => t.id === r.txId);
              return (
                <ProtoTr key={r.id} interactive selected={r.id === openId} onClick={() => setOpenId(r.id)}>
                  <ProtoTd className="text-label-md">{contactName(db, r.supplierId)}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{r.number}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{formatDate(r.date)}</ProtoTd>
                  <ProtoTd>
                    {tx ? (
                      <span className="flex items-center gap-1.5 text-body-sm text-muted-foreground">
                        <Paperclip aria-hidden className="icon-sm" /> Jointe à « {tx.label} »
                      </span>
                    ) : r.status === "received" ? (
                      <span className="text-body-sm text-muted-foreground">À payer avant le {formatDate(r.dueDate)}</span>
                    ) : (
                      <span className="text-body-sm text-muted-foreground">—</span>
                    )}
                  </ProtoTd>
                  <ProtoTd align="right" className="text-label-md tabular-nums">
                    {formatAmount(r.amountTTC)}
                  </ProtoTd>
                  <ProtoTd>
                    <ReceivedBadge status={r.status} />
                  </ProtoTd>
                </ProtoTr>
              );
            })}
          </tbody>
        </ProtoTable>
      )}
      <ReceivedPanel invoice={opened} onClose={() => setOpenId(null)} />
    </>
  );
}

export function ReceivedPanel({ invoice, onClose }: { invoice: ReceivedInvoice | null; onClose: () => void }) {
  return (
    <Sheet open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-140">
        {invoice && <ReceivedDetail key={invoice.id} r={invoice} />}
      </SheetContent>
    </Sheet>
  );
}

function ReceivedDetail({ r }: { r: ReceivedInvoice }) {
  const db = useDb();
  const router = useRouter();
  const [dialog, setDialog] = useState<"refuse" | "dispute" | "pay" | null>(null);
  const tx = db.transactions.find((t) => t.id === r.txId);
  const at = (s: ReceivedStatus) => [...r.history].reverse().find((h) => h.status === s)?.at;
  const final = r.status === "refused" || r.status === "disputed";

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <SheetTitle className="text-heading-lg tabular-nums">{formatAmount(r.amountTTC)}</SheetTitle>
          <ReceivedBadge status={r.status} />
        </div>
        <SheetDescription className="text-label-md text-foreground">
          Facture {r.number} · {contactName(db, r.supplierId)}
        </SheetDescription>
        <p className="text-body-sm text-muted-foreground">
          Reçue le {formatDate(r.date)}
          {r.dueDate ? ` · À payer avant le ${formatDate(r.dueDate)}` : ""}
        </p>
      </div>
      <SheetBody className="gap-5 pt-2">
        <p className="text-body-sm text-muted-foreground">{STATUS[r.status].help}</p>
        {final && r.reason && (
          <Alert
            tone={r.status === "refused" ? "destructive" : "warning"}
            title={r.status === "refused" ? `Refusée : ${r.reason}` : `Contestée : ${r.reason}`}
            description={r.status === "disputed" ? `Demande : ${r.correction === "corrected_invoice" ? "une facture rectificative" : "un avoir"}.` : undefined}
          />
        )}

        <section className="flex flex-col gap-2">
          <h3 className="text-label-md text-foreground">Justificatif</h3>
          {tx ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl p-4 inset-ring inset-ring-border">
              <span className="flex flex-col">
                <span className="flex items-center gap-2 text-body-sm text-foreground">
                  Jointe par Abby à « {tx.label} »
                  <Badge variant="soft" tone="highlight" size="sm">
                    Ajoutée par Abby
                  </Badge>
                </span>
                <span className="text-body-xs text-muted-foreground">
                  {formatDate(tx.date)} · {formatAmount(tx.amount)}
                </span>
              </span>
              <Button variant="link" size="sm" iconRight={<ArrowRight />} onClick={() => router.push(routes.transaction(tx.accountId, tx.id))}>
                Voir
              </Button>
            </div>
          ) : (
            <p className="text-body-sm text-muted-foreground">
              Pas encore de paiement correspondant. Abby la joindra comme justificatif dès que la transaction arrivera sur un de vos comptes.
            </p>
          )}
        </section>

        <Separator />
        <section className="flex flex-col gap-3">
          <h3 className="text-label-md text-foreground">Contenu</h3>
          <ul className="flex flex-col divide-y divide-border rounded-2xl inset-ring inset-ring-border">
            {r.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-4 px-4 py-3 text-body-sm">
                <span className="text-foreground">{l.label}</span>
                <span className="tabular-nums text-foreground">{formatAmount(l.quantity * l.unitPrice)}</span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-1 px-4 text-body-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Total HT</dt>
              <dd className="tabular-nums">{formatAmount(r.amountHT)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">TVA</dt>
              <dd className="tabular-nums">{formatAmount(r.vat)}</dd>
            </div>
            <div className="flex justify-between text-label-md">
              <dt>Total TTC</dt>
              <dd className="tabular-nums">{formatAmount(r.amountTTC)}</dd>
            </div>
          </dl>
        </section>

        <Separator />
        <section className="flex flex-col gap-3">
          <h3 className="text-label-md text-foreground">Chronologie</h3>
          <ProtoTimeline
            steps={[
              { label: "Reçue", date: formatDate(at("received")), state: "done" },
              final
                ? { label: STATUS[r.status].label, date: formatDate(at(r.status)), state: "error", detail: r.reason }
                : { label: "Payée", date: r.status === "paid" ? formatDate(at("paid")) : undefined, state: r.status === "paid" ? "done" : "current" },
            ]}
          />
        </section>
      </SheetBody>
      <SheetFooter>
        <Button variant="ghost" iconLeft={<Download />} onClick={() => toast(`${r.number}.pdf téléchargé`)}>
          PDF
        </Button>
        {r.status === "received" && (
          <>
            <Button variant="secondary" iconLeft={<Ban />} onClick={() => setDialog("refuse")}>
              Refuser
            </Button>
            <Button variant="secondary" iconLeft={<MessageSquareWarning />} onClick={() => setDialog("dispute")}>
              Contester
            </Button>
            <Button iconLeft={<ReceiptText />} onClick={() => setDialog("pay")}>
              Marquer payée
            </Button>
          </>
        )}
        {r.status === "paid" && (
          <Button variant="secondary" iconLeft={<MessageSquareWarning />} onClick={() => setDialog("dispute")}>
            Contester
          </Button>
        )}
      </SheetFooter>
      {dialog === "refuse" && <RefuseDialog r={r} onClose={() => setDialog(null)} />}
      {dialog === "dispute" && <DisputeDialog r={r} onClose={() => setDialog(null)} />}
      {dialog === "pay" && <PayDialog r={r} onClose={() => setDialog(null)} />}
    </>
  );
}

/** Refus : irréversible, réservé aux motifs sérieux ; on fait taper REFUSER pour confirmer, comme aujourd'hui. */
function RefuseDialog({ r, onClose }: { r: ReceivedInvoice; onClose: () => void }) {
  const [reason, setReason] = useState(REFUSAL_REASONS[0]);
  const [comment, setComment] = useState("");
  const [confirm, setConfirm] = useState("");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Refuser la facture {r.number} ?</DialogTitle>
        <DialogDescription>
          Le refus est définitif et réservé aux cas sérieux. Pour un désaccord sur le contenu, contestez-la plutôt : votre fournisseur pourra la corriger.
        </DialogDescription>
        <DialogBody className="gap-4">
          <Field label="Motif">
            <Select value={reason} onValueChange={setReason}>
              {REFUSAL_REASONS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </Select>
          </Field>
          <Field label="Commentaire pour le fournisseur" hint="Facultatif">
            <Textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
          </Field>
          <Field label="Tapez REFUSER pour confirmer">
            <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            tone="destructive"
            disabled={confirm.trim().toUpperCase() !== "REFUSER"}
            onClick={async () => {
              const ok = await actions.refuseReceived(r.id, reason, comment.trim() || undefined);
              if (ok !== null) onClose();
            }}
          >
            Refuser la facture
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DisputeDialog({ r, onClose }: { r: ReceivedInvoice; onClose: () => void }) {
  const [reason, setReason] = useState(DISPUTE_REASONS[0]);
  const [correction, setCorrection] = useState<"credit" | "corrected_invoice">("credit");
  const [comment, setComment] = useState("");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Contester la facture {r.number}</DialogTitle>
        <DialogDescription>Votre fournisseur reçoit votre demande par la plateforme et doit vous répondre par un avoir ou une facture rectificative.</DialogDescription>
        <DialogBody className="gap-4">
          <Field label="Ce qui ne va pas">
            <Select value={reason} onValueChange={setReason}>
              {DISPUTE_REASONS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </Select>
          </Field>
          <div className="flex flex-col gap-2">
            <p className="text-label-md text-foreground">Ce que vous demandez</p>
            <Chips
              legend="Correction demandée"
              options={[
                { value: "credit", label: "Un avoir" },
                { value: "corrected_invoice", label: "Une facture rectificative" },
              ]}
              value={correction}
              onChange={setCorrection}
            />
          </div>
          <Field label="Précisions" hint="Facultatif, transmis au fournisseur">
            <Textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            onClick={async () => {
              const ok = await actions.disputeReceived(r.id, reason, correction, comment.trim() || undefined);
              if (ok !== null) onClose();
            }}
          >
            Envoyer la contestation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Marquer payée : en reliant le paiement s'il est sur un compte (il reçoit la facture comme justificatif). */
function PayDialog({ r, onClose }: { r: ReceivedInvoice; onClose: () => void }) {
  const db = useDb();
  const candidates = db.transactions
    .filter((t) => t.status === "booked" && Math.abs(t.amount + r.amountTTC) < 0.01 && !t.receivedInvoiceId)
    .slice(0, 3);
  const [txId, setTxId] = useState<string>(candidates[0]?.id ?? "none");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Marquer la facture comme payée</DialogTitle>
        <DialogDescription>Reliez-la au paiement : elle en devient le justificatif.</DialogDescription>
        <DialogBody>
          <Field label="Paiement">
            <Select value={txId} onValueChange={setTxId}>
              {candidates.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.label} · {formatDate(t.date)} · {formatAmount(t.amount)}
                </SelectItem>
              ))}
              <SelectItem value="none">Payée autrement (espèces, autre compte…)</SelectItem>
            </Select>
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            onClick={async () => {
              const ok = await actions.markReceivedPaid(r.id, txId === "none" ? undefined : txId);
              if (ok !== null) onClose();
            }}
          >
            Marquer payée
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
