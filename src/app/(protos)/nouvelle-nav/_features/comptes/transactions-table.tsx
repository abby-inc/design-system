"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";
import { formatDate } from "../../_data/format";
import type { Account, Transaction } from "../../_data/types";
import { ProtoAmount } from "../../_ui/amount";
import { ProtoTable, ProtoTableGroup, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { CategoryBadge, ReceiptBadge } from "./category-badge";

/** Liste des transactions : « À venir » en tête, puis les comptabilisées, plus récentes d'abord. */
export function TransactionsTable({
  account,
  upcoming,
  booked,
  locked,
  selectedId,
  onSelect,
  onAdd,
}: {
  account: Account;
  upcoming: Transaction[];
  booked: Transaction[];
  locked: boolean;
  selectedId?: string;
  onSelect: (id: string) => void;
  onAdd?: () => void;
}) {
  if (!upcoming.length && !booked.length) {
    return (
      <Empty variant="outline" className="py-14">
        <EmptyMedia>
          <Picto name="chart" color="rose" size="sm" />
        </EmptyMedia>
        <EmptyContent>
          <EmptyTitle>Aucune transaction pour l’instant</EmptyTitle>
          <EmptyDescription>
            {account.type === "manual"
              ? "Ajoute tes recettes et tes dépenses : ta compta se construit à partir d’elles."
              : "Tes transactions arrivent ici automatiquement, dès la prochaine synchronisation."}
          </EmptyDescription>
        </EmptyContent>
        {onAdd && (
          <EmptyActions>
            <Button iconLeft={<Plus />} onClick={onAdd}>
              Ajouter une transaction
            </Button>
          </EmptyActions>
        )}
      </Empty>
    );
  }
  const row = (t: Transaction) => (
    <ProtoTr key={t.id} interactive selected={t.id === selectedId} onClick={() => onSelect(t.id)}>
      <ProtoTd className="w-32 text-muted-foreground">{formatDate(t.date)}</ProtoTd>
      <ProtoTd className="text-label-md">{t.label}</ProtoTd>
      <ProtoTd className="w-56">
        <CategoryBadge tx={t} locked={locked && !t.categoryConfirmed && t.status === "booked"} />
      </ProtoTd>
      <ProtoTd align="center" className="w-28">
        <span className="inline-flex justify-center">
          <ReceiptBadge tx={t} />
        </span>
      </ProtoTd>
      <ProtoTd align="right" className="w-36 text-label-md">
        <ProtoAmount value={t.amount} />
      </ProtoTd>
    </ProtoTr>
  );
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Date</ProtoTh>
          <ProtoTh>Libellé</ProtoTh>
          <ProtoTh>Catégorie</ProtoTh>
          <ProtoTh align="center">Justificatif</ProtoTh>
          <ProtoTh align="right">Montant</ProtoTh>
        </tr>
      </thead>
      <tbody>
        {upcoming.length > 0 && <ProtoTableGroup colSpan={5}>À venir</ProtoTableGroup>}
        {upcoming.map(row)}
        {upcoming.length > 0 && booked.length > 0 && <ProtoTableGroup colSpan={5}>Comptabilisées</ProtoTableGroup>}
        {booked.map(row)}
      </tbody>
    </ProtoTable>
  );
}
