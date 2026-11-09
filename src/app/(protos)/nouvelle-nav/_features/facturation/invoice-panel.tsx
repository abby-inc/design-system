"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  FileMinus,
  Link2,
  Mail,
  PencilLine,
  ReceiptText,
  Undo2,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { formatAmount, formatDate, maskIban } from "../../_data/format";
import {
  contactName,
  daysOverdue,
  docTotals,
  docType,
  DOC_LABEL,
  invoicedOnQuote,
  isBillable,
  paidAmount,
  quoteExpired,
  remainingDue,
} from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import { PAYMENT_METHODS, type Invoice, type InvoiceStatus } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoTimeline, type ProtoTimelineStep } from "../../_ui/timeline";
import { CreditDialog, DepositDialog, PaymentDialog, ResendDialog } from "./doc-dialogs";
import { money } from "./invoice-preview";
import { quoteRemaining } from "./invoice-list";
import { InvoiceStatusBadge, STATUS_LABEL } from "./status";

type Position = { index: number; total: number; prev?: string; next?: string };

/** Frise du cycle de vie, selon le type de document. */
export function timeline(doc: Invoice): ProtoTimelineStep[] {
  const last = (s: InvoiceStatus) => [...doc.history].reverse().find((h) => h.status === s)?.at;
  const type = docType(doc);
  const step = (label: string, status: InvoiceStatus, state: ProtoTimelineStep["state"], detail?: string): ProtoTimelineStep => ({
    label,
    date: state === "todo" ? undefined : formatDate(last(status)),
    state,
    detail,
  });
  if (type === "quote") {
    const signed = doc.status === "signed";
    const declined = doc.status === "declined";
    return [
      step("Créé", "draft", "done"),
      step("Envoyé", "sent", doc.status === "draft" ? "todo" : "done"),
      declined ? step("Refusé par le client", "declined", "error") : step("Signé", "signed", signed ? "done" : doc.status === "sent" ? "current" : "todo"),
    ];
  }
  if (type === "credit") return [step("Créé", "draft", "done"), step("Émis", "sent", doc.status === "sent" ? "done" : "current")];
  if (doc.status === "refused") return [step("Créée", "draft", "done"), step("Envoyée", "sent", "done"), step("Refusée", "refused", "error", doc.refusalReason)];
  if (doc.status === "cancelled") return [step("Créée", "draft", "done"), step("Envoyée", "sent", "done"), step("Annulée par un avoir", "cancelled", "error")];
  const order: [InvoiceStatus, string][] = [
    ["draft", "Créée"],
    ["sent", "Envoyée"],
    ["accepted", "Acceptée"],
    ["payment_pending", "Paiement en cours"],
    ["paid", "Payée"],
  ];
  const current = order.findIndex(([s]) => s === doc.status);
  return order.map(([s, label], i) => step(label, s, i < current || doc.status === "paid" ? "done" : i === current ? "current" : "todo"));
}

/**
 * Détail d'un document de vente, en panneau latéral : la liste reste visible derrière. Du haut vers le bas :
 * montant et client, ce qui demande une action, le contenu, les paiements, les documents liés, le cycle de vie.
 * L'action principale (encaisser, faire signer, facturer) est dans le pied ; le reste dans le menu « … ».
 */
export function InvoicePanel({
  invoice,
  position,
  onClose,
  onNavigate,
}: {
  invoice: Invoice | null;
  position?: Position;
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <Sheet open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-140">
        {invoice && <Detail key={invoice.id} doc={invoice} position={position} onNavigate={onNavigate} />}
      </SheetContent>
    </Sheet>
  );
}

type DialogKind = "payment" | "deposit" | "credit" | "correct" | "email" | "remind" | null;

function Detail({ doc, position, onNavigate }: { doc: Invoice; position?: Position; onNavigate: (id: string) => void }) {
  const db = useDb();
  const router = useRouter();
  const [dialog, setDialog] = useState<DialogKind>(null);
  const type = docType(doc);
  const totals = docTotals(doc);
  const account = db.accounts.find((a) => a.id === doc.receivingAccountId);
  const linkedTx = db.transactions.find((t) => t.invoiceId === doc.id);
  const late = daysOverdue(doc);
  const test = db.billingMode === "test";
  const billable = isBillable(doc);
  const open = billable && ["sent", "accepted", "payment_pending"].includes(doc.status);
  const due = remainingDue(doc);
  const related = doc.relatedId ? db.invoices.find((d) => d.id === doc.relatedId) : undefined;
  const children = db.invoices.filter((d) => d.relatedId === doc.id);
  const sign = type === "credit" ? -1 : 1;
  const edit = (id: string) => router.push(routes.facture(id));

  const primary = (() => {
    if (open)
      return (
        <Button iconLeft={<ReceiptText />} onClick={() => setDialog("payment")}>
          Enregistrer un paiement
        </Button>
      );
    if (type === "quote" && doc.status === "sent")
      return (
        <>
          <Button variant="secondary" onClick={() => actions.setQuoteStatus(doc.id, "declined")}>
            Marquer refusé
          </Button>
          <Button onClick={() => actions.setQuoteStatus(doc.id, "signed")}>Marquer signé</Button>
        </>
      );
    if (type === "quote" && doc.status === "signed" && quoteRemaining(db, doc) > 0)
      return (
        <>
          <Button variant="secondary" onClick={() => setDialog("deposit")}>
            Facturer un acompte
          </Button>
          <Button
            iconRight={<ArrowRight />}
            onClick={async () => {
              const res = await actions.quoteInvoice(doc.id);
              if (res) edit(res.id);
            }}
          >
            Facture finale
          </Button>
        </>
      );
    return null;
  })();

  return (
    <>
      <div className="-mt-2 flex items-center gap-1 pr-10">
        {position && position.total > 1 && (
          <>
            <IconButton size="sm" icon={<ChevronLeft />} aria-label="Document précédent" disabled={!position.prev} onClick={() => position.prev && onNavigate(position.prev)} />
            <IconButton size="sm" icon={<ChevronRight />} aria-label="Document suivant" disabled={!position.next} onClick={() => position.next && onNavigate(position.next)} />
            <span className="pl-1 text-body-sm text-muted-foreground">
              {position.index + 1} sur {position.total}
            </span>
          </>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton size="sm" variant="ghost" className="ml-auto" icon={<Ellipsis />} aria-label="Plus d’actions" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {!test && (
              <DropdownMenuItem icon={<Mail />} onSelect={() => setDialog("email")}>
                Envoyer par e-mail
              </DropdownMenuItem>
            )}
            <DropdownMenuItem icon={<Download />} onSelect={() => toast(`${doc.number}.pdf téléchargé`)}>
              Télécharger le PDF
            </DropdownMenuItem>
            {((open && doc.onlinePayment) || (type === "quote" && doc.status === "sent")) && (
              <DropdownMenuItem
                icon={<Link2 />}
                onSelect={() => {
                  void navigator.clipboard?.writeText(`${window.location.origin}/portail/${doc.id}`);
                  toast(type === "quote" ? "Lien de signature copié" : "Lien de paiement copié");
                }}
              >
                {type === "quote" ? "Copier le lien de signature" : "Copier le lien de paiement"}
              </DropdownMenuItem>
            )}
            {doc.number && (
              <DropdownMenuItem icon={<ExternalLink />} onSelect={() => window.open(`/portail/${doc.id}`, "_blank")}>
                Voir ce que voit le client
              </DropdownMenuItem>
            )}
            {type !== "credit" && type !== "deposit" && (
              <DropdownMenuItem
                icon={<Copy />}
                onSelect={async () => {
                  const res = await actions.duplicateInvoice(doc.id);
                  if (res) edit(res.id);
                }}
              >
                Dupliquer
              </DropdownMenuItem>
            )}
            {billable && doc.status !== "cancelled" && (
              <>
                <DropdownMenuItem icon={<PencilLine />} onSelect={() => setDialog("correct")}>
                  Corriger la facture
                </DropdownMenuItem>
                <DropdownMenuItem icon={<FileMinus />} onSelect={() => setDialog("credit")}>
                  Faire un avoir
                </DropdownMenuItem>
              </>
            )}
            {billable && paidAmount(doc) > 0 && (
              <DropdownMenuItem icon={<Undo2 />} onSelect={() => actions.clearPayments(doc.id)}>
                Marquer comme non payée
              </DropdownMenuItem>
            )}
            <div role="separator" className="-mx-2 my-2 h-px bg-border" />
            <DropdownMenuItem icon={doc.archived ? <ArchiveRestore /> : <Archive />} onSelect={() => actions.archiveInvoice(doc.id, !doc.archived)}>
              {doc.archived ? "Désarchiver" : "Archiver"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <SheetTitle className="text-heading-lg tabular-nums">{doc.currency ? money(sign * doc.amountTTC, doc.currency) : formatAmount(sign * doc.amountTTC)}</SheetTitle>
          <InvoiceStatusBadge status={doc.status} doc={doc} />
        </div>
        <SheetDescription className="text-label-md text-foreground">
          {DOC_LABEL[type]} {doc.number ?? "en brouillon"} · {contactName(db, doc.clientId)}
          {test && " · test"}
        </SheetDescription>
        <p className="text-body-sm text-muted-foreground">
          {doc.title ? `${doc.title} · ` : ""}Émis{type === "quote" || type === "credit" ? "" : "e"} le {formatDate(doc.date)}
          {billable && doc.dueDate ? ` · Échéance ${formatDate(doc.dueDate)}` : ""}
          {type === "quote" && doc.validityDays ? ` · Valable ${doc.validityDays} jours` : ""}
        </p>
      </div>

      <SheetBody className="gap-5 pt-2">
        {doc.status === "refused" && (
          <Alert
            tone="destructive"
            title="Votre client a refusé cette facture"
            description={doc.refusalReason}
            action={
              <Button
                variant="outline"
                size="sm"
                iconLeft={<PencilLine />}
                onClick={async () => {
                  const ok = await actions.correctInvoice(doc.id);
                  if (ok !== null) edit(doc.id);
                }}
              >
                Corriger et renvoyer
              </Button>
            }
          />
        )}
        {late > 0 && (
          <Alert
            tone="warning"
            title={`En retard de ${late} jour${late > 1 ? "s" : ""}`}
            description={`L’échéance était le ${formatDate(doc.dueDate)}. Une relance rappelle la facture à votre client.`}
            action={
              <Button variant="outline" size="sm" onClick={() => setDialog("remind")}>
                Relancer
              </Button>
            }
          />
        )}
        {doc.immediateAdvance === "pending" && (
          <Alert
            tone="info"
            title="Avance immédiate : en attente de votre client"
            description="Il valide la demande en ligne sous 48 h. L’URSSAF vous verse ensuite la totalité ; il ne paie que 50 %."
            action={
              <Button variant="outline" size="sm" onClick={() => actions.sapValidate(doc.id)}>
                Simuler sa validation
              </Button>
            }
          />
        )}
        {quoteExpired(doc) && (
          <Alert tone="warning" title="Devis expiré" description="Sa durée de validité est passée : dupliquez-le pour en renvoyer un à jour." />
        )}

        <section className="flex flex-col gap-3">
          <h3 className="text-label-md text-foreground">Contenu</h3>
          <ul className="flex flex-col divide-y divide-border rounded-2xl inset-ring inset-ring-border">
            {doc.lines.map((l, i) => (
              <li key={i} className="flex items-start justify-between gap-4 px-4 py-3">
                <span className="flex min-w-0 flex-col">
                  <span className="text-body-sm text-foreground">{l.label}</span>
                  <span className="text-body-xs text-muted-foreground">
                    {String(l.quantity).replace(".", ",")} {l.unit ?? "×"} {l.unit ? "× " : ""}
                    {formatAmount(l.unitPrice)}
                    {l.discount ? ` · remise ${l.discount} %` : ""}
                    {l.kind === "disbursement" ? " · débours" : ""}
                  </span>
                </span>
                <span className="text-label-md tabular-nums text-foreground">{formatAmount(totals.lineHt(l))}</span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-1 px-4 text-body-sm">
            {totals.discountAmount > 0 && <Row label="Remise">−{formatAmount(totals.discountAmount)}</Row>}
            {totals.vatByRate.length ? (
              <>
                <Row label="Total HT">{formatAmount(totals.ht)}</Row>
                {totals.vatByRate.map((v) => (
                  <Row key={v.rate} label={`TVA ${String(v.rate).replace(".", ",")} %`}>
                    {formatAmount(v.amount)}
                  </Row>
                ))}
              </>
            ) : (
              <Row label="TVA">Non applicable</Row>
            )}
            <Row label="Total TTC" strong>
              {formatAmount(totals.ttc)}
            </Row>
          </dl>
        </section>

        {billable && doc.number && (
          <>
            <Separator />
            <section className="flex flex-col gap-2">
              <h3 className="text-label-md text-foreground">Paiements</h3>
              {(doc.payments ?? []).length === 0 ? (
                <p className="text-body-sm text-muted-foreground">Aucun paiement reçu pour l’instant.</p>
              ) : (
                (doc.payments ?? []).map((p) => {
                  const tx = p.txId ? db.transactions.find((t) => t.id === p.txId) : undefined;
                  return (
                    <div key={p.id} className="flex items-center justify-between gap-4 text-body-sm">
                      <span className="flex flex-col">
                        <span className="text-foreground">
                          {formatDate(p.date)} · {PAYMENT_METHODS[p.method]}
                        </span>
                        {tx && (
                          <button
                            type="button"
                            className="self-start text-body-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                            onClick={() => router.push(routes.transaction(tx.accountId, tx.id))}
                          >
                            Rapproché de « {tx.label} »
                          </button>
                        )}
                      </span>
                      <span className="text-label-md tabular-nums text-foreground">{formatAmount(p.amount)}</span>
                    </div>
                  );
                })
              )}
              {doc.status !== "cancelled" && due > 0 && paidAmount(doc) > 0 && (
                <p className="text-body-sm text-warning-soft-foreground">Reste à encaisser : {formatAmount(due)}</p>
              )}
              {open && (
                <p className="text-body-sm text-muted-foreground">
                  {doc.onlinePayment ? "Paiement par carte en ligne proposé à votre client. " : ""}
                  {(doc.reminders ?? []).length
                    ? `${doc.reminders!.length} relance${doc.reminders!.length > 1 ? "s" : ""} envoyée${doc.reminders!.length > 1 ? "s" : ""}. `
                    : ""}
                  {db.settings.reminders.enabled && doc.dueDate ? "Relances automatiques activées." : ""}
                </p>
              )}
              {doc.recurrenceId && (
                <Button variant="link" size="sm" className="self-start px-0" iconRight={<ArrowRight />} onClick={() => router.push(`${routes.facturation}/recurrences`)}>
                  Facture récurrente : voir la récurrence
                </Button>
              )}
            </section>
          </>
        )}

        {(related || children.length > 0) && (
          <>
            <Separator />
            <section className="flex flex-col gap-2">
              <h3 className="text-label-md text-foreground">Documents liés</h3>
              {[...(related ? [related] : []), ...children].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => (d.status === "draft" ? edit(d.id) : onNavigate(d.id))}
                  className="flex items-center justify-between gap-4 rounded-xl px-3 py-2 text-left text-body-sm outline-none transition-colors duration-fast hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  <span className="text-foreground">
                    {DOC_LABEL[docType(d)]} {d.number ?? "(brouillon)"}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="tabular-nums text-muted-foreground">{formatAmount(docType(d) === "credit" ? -d.amountTTC : d.amountTTC)}</span>
                    <span className="text-body-xs text-muted-foreground">{STATUS_LABEL[d.status]}</span>
                  </span>
                </button>
              ))}
              {type === "quote" && doc.status === "signed" && (
                <p className="px-3 text-body-sm text-muted-foreground">
                  Facturé : {formatAmount(invoicedOnQuote(db, doc.id).reduce((s, d) => s + d.amountTTC, 0))} sur {formatAmount(doc.amountTTC)}
                </p>
              )}
            </section>
          </>
        )}

        <Separator />
        <section className="flex flex-col gap-3">
          <h3 className="text-label-md text-foreground">Cycle de vie</h3>
          <ProtoTimeline steps={timeline(doc)} />
          {doc.history
            .filter((h) => h.note)
            .map((h, i) => (
              <p key={i} className="text-body-xs text-muted-foreground">
                {formatDate(h.at)} · {h.note}
              </p>
            ))}
        </section>

        {billable && (
          <>
            <Separator />
            <section className="flex flex-col gap-1">
              <h3 className="text-label-md text-foreground">Compte de réception</h3>
              <p className="text-body-sm text-foreground">{account?.name ?? "Saisie manuelle"}</p>
              <p className="text-body-sm text-muted-foreground">
                {account?.iban ? maskIban(account.iban) : "Pas de RIB sur la facture : le paiement sera suivi dans votre saisie manuelle."}
              </p>
              {linkedTx && (
                <Button
                  variant="link"
                  size="sm"
                  className="self-start px-0"
                  iconRight={<ArrowRight />}
                  onClick={() => router.push(routes.transaction(linkedTx.accountId, linkedTx.id))}
                >
                  {linkedTx.status === "upcoming" ? "Voir la transaction à venir" : "Voir la transaction"}
                </Button>
              )}
            </section>
          </>
        )}
      </SheetBody>

      <SheetFooter>
        {primary ?? (
          <Button variant="secondary" iconLeft={<Download />} onClick={() => toast(`${doc.number}.pdf téléchargé`)}>
            Télécharger le PDF
          </Button>
        )}
      </SheetFooter>

      {dialog === "payment" && <PaymentDialog doc={doc} open onOpenChange={(o) => !o && setDialog(null)} />}
      {dialog === "email" && <ResendDialog doc={doc} open onOpenChange={(o) => !o && setDialog(null)} />}
      {dialog === "remind" && <ResendDialog reminder doc={doc} open onOpenChange={(o) => !o && setDialog(null)} />}
      {dialog === "deposit" && (
        <DepositDialog quote={doc} open onOpenChange={(o) => !o && setDialog(null)} onCreated={(id) => edit(id)} />
      )}
      {(dialog === "credit" || dialog === "correct") && (
        <CreditDialog
          doc={doc}
          correcting={dialog === "correct"}
          open
          onOpenChange={(o) => !o && setDialog(null)}
          onCreated={(id) => edit(id)}
        />
      )}
    </>
  );
}

function Row({ label, strong, children }: { label: string; strong?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={strong ? "text-label-md text-foreground" : "text-muted-foreground"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-label-md text-foreground" : "text-foreground"}`}>{children}</dd>
    </div>
  );
}
