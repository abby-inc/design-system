"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, Download, PencilLine } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";
import { formatAmount, formatDate, maskIban } from "../../_data/format";
import { amountHT, contactName, daysOverdue } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import type { Invoice } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoTimeline } from "../../_ui/timeline";
import { timeline } from "./invoice-detail";
import { InvoiceStatusBadge } from "./status";

/**
 * Détail d'une facture émise, en panneau latéral comme une transaction : la liste reste visible derrière.
 * Du haut vers le bas : le montant et le client, ce qui demande une action (refus, retard), le contenu,
 * le cycle de vie, puis où l'argent arrive. Un brouillon s'ouvre en page (formulaire d'édition).
 */
export function InvoicePanel({
  invoice,
  position,
  onClose,
  onNavigate,
}: {
  invoice: Invoice | null;
  position?: { index: number; total: number; prev?: string; next?: string };
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <Sheet open={!!invoice} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="max-w-140">
        {invoice && <Detail key={invoice.id} inv={invoice} position={position} onNavigate={onNavigate} />}
      </SheetContent>
    </Sheet>
  );
}

function Detail({
  inv,
  position,
  onNavigate,
}: {
  inv: Invoice;
  position?: { index: number; total: number; prev?: string; next?: string };
  onNavigate: (id: string) => void;
}) {
  const db = useDb();
  const router = useRouter();
  const account = db.accounts.find((a) => a.id === inv.receivingAccountId);
  const linkedTx = db.transactions.find((t) => t.invoiceId === inv.id);
  const late = daysOverdue(inv);
  const test = db.billingMode === "test";

  return (
    <>
      {position && position.total > 1 && (
        <div className="-mt-2 flex items-center gap-1 pr-10">
          <IconButton size="sm" icon={<ChevronLeft />} aria-label="Facture précédente" disabled={!position.prev} onClick={() => position.prev && onNavigate(position.prev)} />
          <IconButton size="sm" icon={<ChevronRight />} aria-label="Facture suivante" disabled={!position.next} onClick={() => position.next && onNavigate(position.next)} />
          <span className="pl-1 text-body-sm text-muted-foreground">
            {position.index + 1} sur {position.total}
          </span>
        </div>
      )}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <SheetTitle className="text-heading-lg tabular-nums">{formatAmount(inv.amountTTC)}</SheetTitle>
          <InvoiceStatusBadge status={inv.status} />
        </div>
        <SheetDescription className="text-label-md text-foreground">
          {contactName(db, inv.clientId)} · {inv.number ?? "Brouillon"}
          {test && " · Facture test"}
        </SheetDescription>
        <p className="text-body-sm text-muted-foreground">
          Émise le {formatDate(inv.date)} · Échéance {formatDate(inv.dueDate)}
        </p>
      </div>

      <SheetBody className="gap-5 pt-2">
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
                onClick={async () => {
                  const ok = await actions.correctInvoice(inv.id);
                  if (ok !== null) router.push(routes.facture(inv.id));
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
            description={`L’échéance était le ${formatDate(inv.dueDate)}. Une relance rappelle la facture à ton client.`}
            action={
              <Button variant="outline" size="sm" onClick={() => toast("Les relances arrivent dans une prochaine version.", "info")}>
                Relancer
              </Button>
            }
          />
        )}

        <section className="flex flex-col gap-3">
          <h3 className="text-label-md text-foreground">Contenu</h3>
          <ul className="flex flex-col divide-y divide-border rounded-2xl inset-ring inset-ring-border">
            {inv.lines.map((l, i) => (
              <li key={i} className="flex items-start justify-between gap-4 px-4 py-3">
                <span className="flex flex-col">
                  <span className="text-body-sm text-foreground">{l.label}</span>
                  <span className="text-body-xs text-muted-foreground">
                    {l.quantity} × {formatAmount(l.unitPrice)}
                  </span>
                </span>
                <span className="text-label-md tabular-nums text-foreground">{formatAmount(l.quantity * l.unitPrice)}</span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-1 px-4 text-body-sm">
            {inv.vatRate ? (
              <>
                <Row label="Total HT">{formatAmount(amountHT(inv))}</Row>
                <Row label={`TVA ${String(inv.vatRate).replace(".", ",")} %`}>{formatAmount(inv.amountTTC - amountHT(inv))}</Row>
              </>
            ) : (
              <Row label="TVA">Non applicable</Row>
            )}
            <Row label="Total TTC" strong>
              {formatAmount(inv.amountTTC)}
            </Row>
          </dl>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <h3 className="text-label-md text-foreground">Cycle de vie</h3>
          <ProtoTimeline steps={timeline(inv)} />
        </section>

        <Separator />

        <section className="flex flex-col gap-1">
          <h3 className="text-label-md text-foreground">Compte de réception</h3>
          <p className="text-body-sm text-foreground">{account?.name ?? "Saisie manuelle"}</p>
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
        </section>
      </SheetBody>

      <SheetFooter>
        <Button variant="secondary" iconLeft={<Download />} onClick={() => toast("Le PDF arrive avec le nouveau flux de création.", "info")}>
          Télécharger le PDF
        </Button>
        <Button variant="outline" onClick={() => router.push(routes.facture(inv.id))}>
          Ouvrir la facture
        </Button>
      </SheetFooter>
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
