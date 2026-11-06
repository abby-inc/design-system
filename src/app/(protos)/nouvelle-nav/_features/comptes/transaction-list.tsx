"use client";

import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDate } from "../../_data/format";
import { PAYMENT_METHODS, type Account, type Transaction } from "../../_data/types";
import { isPersonal } from "../../_data/selectors";
import { ProtoAmount } from "../../_ui/amount";
import { ProtoTable, ProtoTableGroup, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { ReceiptBadge, VatLabel } from "./category-badge";
import { CategoryCell } from "./category-cell";

const dayLabel = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "short", year: "numeric" });

/**
 * Liste des transactions, groupée par jour (comme l'existant). « À venir » en tête, sans action (D-5626).
 * En vue agrégée, chaque ligne dit de quel compte elle vient.
 */
export function TransactionList({
  upcoming,
  booked,
  accounts,
  showAccount,
  isLocked,
  selectedId,
  onSelect,
}: {
  upcoming: Transaction[];
  booked: Transaction[];
  accounts: Account[];
  showAccount: boolean;
  isLocked: (t: Transaction) => boolean;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const days = new Map<string, Transaction[]>();
  booked.forEach((t) => {
    const k = t.date.slice(0, 10);
    days.set(k, [...(days.get(k) ?? []), t]);
  });
  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? "";
  const cols = 5;

  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Libellé</ProtoTh>
          <ProtoTh className="w-56">Catégorie</ProtoTh>
          <ProtoTh className="w-24">TVA</ProtoTh>
          <ProtoTh align="center" className="w-28">
            Justificatif
          </ProtoTh>
          <ProtoTh align="right" className="w-36">
            Montant
          </ProtoTh>
        </tr>
      </thead>
      <tbody>
        {upcoming.length > 0 && <ProtoTableGroup colSpan={cols}>À venir</ProtoTableGroup>}
        {upcoming.map((t) => (
          <ProtoTr key={t.id}>
            <ProtoTd colSpan={4}>
              <span className="flex items-center gap-3">
                <Clock aria-hidden className="icon-md text-muted-foreground" />
                <span className="flex flex-col">
                  <span className="text-label-md">{t.label}</span>
                  <span className="text-body-xs text-muted-foreground">
                    Prévu le {formatDate(t.date)}
                    {showAccount && ` · ${accountName(t.accountId)}`}
                  </span>
                </span>
              </span>
            </ProtoTd>
            <ProtoTd align="right" className="text-label-md text-muted-foreground">
              <ProtoAmount value={t.amount} colored={false} />
            </ProtoTd>
          </ProtoTr>
        ))}
        {[...days.entries()].map(([day, list]) => (
          <DayGroup key={day} day={day}>
            {list.map((t) => (
              <ProtoTr key={t.id} interactive selected={t.id === selectedId} onClick={() => onSelect(t.id)}>
                <ProtoTd>
                  <span className="flex flex-col">
                    <span className={cn("text-label-md", isPersonal(t) && "text-muted-foreground")}>{t.label}</span>
                    <span className="text-body-xs text-muted-foreground">
                      {[t.counterparty, t.paymentMethod && PAYMENT_METHODS[t.paymentMethod], showAccount && accountName(t.accountId)]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                </ProtoTd>
                <ProtoTd>
                  <CategoryCell tx={t} locked={isLocked(t)} />
                </ProtoTd>
                <ProtoTd className="tabular-nums">
                  <VatLabel tx={t} />
                </ProtoTd>
                <ProtoTd align="center">
                  <span className="inline-flex justify-center">
                    <ReceiptBadge tx={t} />
                  </span>
                </ProtoTd>
                <ProtoTd align="right" className={cn("text-label-md", isPersonal(t) && "text-muted-foreground")}>
                  <ProtoAmount value={t.amount} colored={!isPersonal(t)} />
                </ProtoTd>
              </ProtoTr>
            ))}
          </DayGroup>
        ))}
      </tbody>
    </ProtoTable>
  );
}

function DayGroup({ day, children }: { day: string; children: React.ReactNode }) {
  const label = dayLabel.format(new Date(`${day}T12:00:00`));
  return (
    <>
      <ProtoTableGroup colSpan={5}>{label.charAt(0).toUpperCase() + label.slice(1)}</ProtoTableGroup>
      {children}
    </>
  );
}
