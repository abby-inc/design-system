"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";
import { formatDate } from "../../_data/format";
import { contactName } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { ProtoTabs } from "../../_ui/tabs";
import { FacturationLayout } from "./facturation-layout";
import { InvoiceStatusBadge } from "./status";

const QUOTE_STATUS = { draft: "Brouillon", sent: "Envoyé", signed: "Signé" } as const;

export function SalesDocuments() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = params.get("onglet") ?? "factures";
  const setTab = (id: string) => router.replace(id === "factures" ? pathname : `${pathname}?onglet=${id}`, { scroll: false });

  const invoices = [...db.invoices].sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999"));

  return (
    <FacturationLayout
      actions={
        <Button iconLeft={<Plus />} onClick={() => router.push(routes.nouvelleFacture)}>
          Créer une facture
        </Button>
      }
    >
      <h2 className="text-heading-md text-foreground">Documents de vente</h2>
      <ProtoTabs
        tabs={[
          { id: "factures", label: "Factures", count: db.invoices.length },
          { id: "devis", label: "Devis", count: db.quotes.length },
          { id: "avoirs", label: "Avoirs", count: db.creditNotes.length },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "factures" &&
        (invoices.length ? (
          <ProtoTable>
            <thead>
              <tr>
                <ProtoTh>Numéro</ProtoTh>
                <ProtoTh>Client</ProtoTh>
                <ProtoTh>Date</ProtoTh>
                <ProtoTh align="right">Montant TTC</ProtoTh>
                <ProtoTh>Statut</ProtoTh>
              </tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <ProtoTr key={i.id} interactive onClick={() => router.push(routes.facture(i.id))}>
                  <ProtoTd className="text-label-md">{i.number ?? <span className="text-muted-foreground">Brouillon</span>}</ProtoTd>
                  <ProtoTd>{contactName(db, i.clientId)}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{formatDate(i.date)}</ProtoTd>
                  <ProtoTd align="right" className="text-label-md">
                    <ProtoAmount value={i.amountTTC} sign={false} colored={false} />
                  </ProtoTd>
                  <ProtoTd>
                    <InvoiceStatusBadge status={i.status} />
                  </ProtoTd>
                </ProtoTr>
              ))}
            </tbody>
          </ProtoTable>
        ) : (
          <Empty variant="outline" className="py-14">
            <EmptyMedia>
              <Picto name="mail" color="rose" size="sm" />
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle>Aucune facture pour l’instant</EmptyTitle>
              <EmptyDescription>Crée ta première facture : Abby suit son cycle de vie jusqu’au paiement.</EmptyDescription>
            </EmptyContent>
            <EmptyActions>
              <Button iconLeft={<Plus />} onClick={() => router.push(routes.nouvelleFacture)}>
                Créer une facture
              </Button>
            </EmptyActions>
          </Empty>
        ))}
      {tab === "devis" && (
        <SimpleList
          empty="Aucun devis. La création de devis arrive dans une prochaine version."
          rows={db.quotes.map((q) => ({
            id: q.id,
            cells: [q.number, contactName(db, q.clientId), formatDate(q.date)],
            amount: q.amountTTC,
            status: QUOTE_STATUS[q.status],
          }))}
        />
      )}
      {tab === "avoirs" && (
        <SimpleList
          empty="Aucun avoir. La création d’avoirs arrive dans une prochaine version."
          rows={db.creditNotes.map((a) => ({
            id: a.id,
            cells: [a.number, contactName(db, a.clientId), formatDate(a.date)],
            amount: -a.amountTTC,
            status: `Sur ${a.invoiceNumber}`,
          }))}
        />
      )}
    </FacturationLayout>
  );
}

function SimpleList({
  rows,
  empty,
}: {
  rows: { id: string; cells: string[]; amount: number; status: string }[];
  empty: string;
}) {
  if (!rows.length) {
    return (
      <Empty variant="outline">
        <EmptyContent>
          <EmptyDescription>{empty}</EmptyDescription>
        </EmptyContent>
      </Empty>
    );
  }
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Numéro</ProtoTh>
          <ProtoTh>Client</ProtoTh>
          <ProtoTh>Date</ProtoTh>
          <ProtoTh align="right">Montant TTC</ProtoTh>
          <ProtoTh>Statut</ProtoTh>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <ProtoTr key={r.id}>
            <ProtoTd className="text-label-md">{r.cells[0]}</ProtoTd>
            <ProtoTd>{r.cells[1]}</ProtoTd>
            <ProtoTd className="text-muted-foreground">{r.cells[2]}</ProtoTd>
            <ProtoTd align="right" className="text-label-md">
              <ProtoAmount value={r.amount} sign={false} colored={false} />
            </ProtoTd>
            <ProtoTd>
              <Badge variant="soft" size="sm">
                {r.status}
              </Badge>
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}
