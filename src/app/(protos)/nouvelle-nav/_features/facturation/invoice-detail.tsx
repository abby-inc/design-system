"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, PencilLine } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatAmount, formatDate, maskIban } from "../../_data/format";
import { contactName } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { Invoice, InvoiceStatus } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { ProtoTimeline, type ProtoTimelineStep } from "../../_ui/timeline";
import { FacturationLayout } from "./facturation-layout";
import { InvoiceEditor } from "./invoice-editor";
import { InvoiceStatusBadge } from "./status";

const ORDER: InvoiceStatus[] = ["draft", "sent", "accepted", "payment_pending", "paid"];
const STEP_LABEL: Record<InvoiceStatus, string> = {
  draft: "Créée",
  sent: "Envoyée",
  accepted: "Acceptée",
  payment_pending: "Paiement en cours",
  paid: "Payée",
  refused: "Refusée",
};

export function timeline(inv: Invoice): ProtoTimelineStep[] {
  const last = (s: InvoiceStatus) => [...inv.history].reverse().find((h) => h.status === s)?.at;
  if (inv.status === "refused") {
    return [
      { label: "Créée", date: formatDate(last("draft")), state: "done" },
      { label: "Envoyée", date: formatDate(last("sent")), state: "done" },
      { label: "Refusée", date: formatDate(last("refused")), state: "error", detail: inv.refusalReason },
    ];
  }
  const current = ORDER.indexOf(inv.status);
  return ORDER.map((s, i) => ({
    label: STEP_LABEL[s],
    date: i <= current ? formatDate(last(s)) : undefined,
    state: i < current || inv.status === "paid" ? "done" : i === current ? "current" : "todo",
  }));
}

export function InvoiceDetail({ id }: { id: string }) {
  const db = useDb();
  const router = useRouter();
  const inv = db.invoices.find((i) => i.id === id);
  if (!inv) {
    return (
      <FacturationLayout>
        <Alert tone="warning" title="Facture introuvable" description="Elle n’existe pas dans ce scénario." />
      </FacturationLayout>
    );
  }
  // Un brouillon s'ouvre dans l'éditeur plein écran.
  if (inv.status === "draft") return <InvoiceEditor key={inv.id} invoice={inv} />;
  const account = db.accounts.find((a) => a.id === inv.receivingAccountId);
  const linkedTx = db.transactions.find((t) => t.invoiceId === inv.id);
  const title = inv.number ? `Facture ${inv.number}` : "Brouillon de facture";

  return (
    <FacturationLayout>
      <div className="flex items-center gap-3">
        <Button asChild variant="link" size="sm" className="px-0">
          <Link href={routes.facturation}>Documents de vente</Link>
        </Button>
        <span className="text-muted-foreground">/</span>
        <h2 className="text-heading-md text-foreground">{title}</h2>
        <InvoiceStatusBadge status={inv.status} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-6">
        <div className="flex min-w-0 flex-col gap-6">
          {inv.status === "refused" && (
            <Alert
              tone="destructive"
              title="Ton client a refusé cette facture"
              description={inv.refusalReason}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  iconLeft={<PencilLine />}
                  onClick={() => actions.correctInvoice(inv.id)}
                >
                  Corriger et renvoyer
                </Button>
              }
            />
          )}
          {(
            <Card>
              <CardHeader>
                <CardTitle>{contactName(db, inv.clientId)}</CardTitle>
              </CardHeader>
              <CardContent className="gap-4">
                <dl className="grid grid-cols-3 gap-4">
                  <Info label="Date">{formatDate(inv.date)}</Info>
                  <Info label="Échéance">{formatDate(inv.dueDate)}</Info>
                  <Info label="Montant TTC">{formatAmount(inv.amountTTC)}</Info>
                </dl>
                <ProtoTable>
                  <thead>
                    <tr>
                      <ProtoTh>Désignation</ProtoTh>
                      <ProtoTh align="right">Quantité</ProtoTh>
                      <ProtoTh align="right">Prix unitaire</ProtoTh>
                      <ProtoTh align="right">Total</ProtoTh>
                    </tr>
                  </thead>
                  <tbody>
                    {inv.lines.map((l, i) => (
                      <ProtoTr key={i}>
                        <ProtoTd>{l.label}</ProtoTd>
                        <ProtoTd align="right">{l.quantity}</ProtoTd>
                        <ProtoTd align="right">{formatAmount(l.unitPrice)}</ProtoTd>
                        <ProtoTd align="right" className="text-label-md">
                          {formatAmount(l.quantity * l.unitPrice)}
                        </ProtoTd>
                      </ProtoTr>
                    ))}
                  </tbody>
                </ProtoTable>
              </CardContent>
            </Card>
          )}
          {inv.status === "sent" && (
            <Alert
              tone="info"
              title="En attente de ton client"
              description="Le statut évolue tout seul avec la facturation électronique : acceptée, refusée, puis payée."
            />
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Cycle de vie</CardTitle>
            </CardHeader>
            <CardContent>
              <ProtoTimeline steps={timeline(inv)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Compte de réception</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-label-md text-foreground">{account?.name ?? "Saisie manuelle"}</p>
              <p className="text-body-sm text-muted-foreground">
                {account?.iban ? maskIban(account.iban) : "Pas de RIB sur la facture : le paiement sera suivi dans ta saisie manuelle."}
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
            </CardContent>
          </Card>
        </div>
      </div>
    </FacturationLayout>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-body-sm text-muted-foreground">{label}</dt>
      <dd className="text-label-md text-foreground">{children}</dd>
    </div>
  );
}
