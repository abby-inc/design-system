"use client";

import { Pause, Play, Square } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { formatAmount, formatDate } from "../../_data/format";
import { contactName } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { Recurrence } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";

const FREQ: Record<Recurrence["frequency"], string> = { weekly: "Chaque semaine", monthly: "Chaque mois", quarterly: "Chaque trimestre", yearly: "Chaque année" };
const STATUS: Record<Recurrence["status"], { label: string; tone: "success" | "neutral" | "warning" }> = {
  active: { label: "Active", tone: "success" },
  paused: { label: "En pause", tone: "warning" },
  ended: { label: "Terminée", tone: "neutral" },
};

/** Factures récurrentes : une page à part (flèche retour), ouverte depuis le menu « … » de Facturation. */
export function Recurrences() {
  const db = useDb();
  return (
    <>
      <ProtoTopBar title="Factures récurrentes" subtitle="Facturation" backHref={routes.facturation} />
      <ProtoPage>
        <p className="max-w-2xl text-body-md text-muted-foreground">
          Abby crée chaque facture à la date prévue et l’envoie si vous l’avez demandé. Pour en créer une, choisissez « Récurrence » dans une nouvelle facture.
        </p>
        {db.recurrences.length === 0 ? (
          <Empty variant="outline">
            <EmptyContent>
              <EmptyDescription>Aucune facture récurrente.</EmptyDescription>
            </EmptyContent>
          </Empty>
        ) : (
          <ProtoTable>
            <thead>
              <tr>
                <ProtoTh>Client</ProtoTh>
                <ProtoTh>Fréquence</ProtoTh>
                <ProtoTh>Prochaine facture</ProtoTh>
                <ProtoTh>Envoi</ProtoTh>
                <ProtoTh align="right">Montant TTC</ProtoTh>
                <ProtoTh>Statut</ProtoTh>
                <ProtoTh />
              </tr>
            </thead>
            <tbody>
              {db.recurrences.map((r) => (
                <ProtoTr key={r.id}>
                  <ProtoTd className="text-label-md">
                    {contactName(db, r.clientId)}
                    {r.title && <span className="block text-body-xs text-muted-foreground">{r.title}</span>}
                  </ProtoTd>
                  <ProtoTd className="text-muted-foreground">{FREQ[r.frequency]}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{r.status === "ended" ? "—" : formatDate(r.nextDate)}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{r.autoSend ? "Automatique" : "Brouillon à valider"}</ProtoTd>
                  <ProtoTd align="right" className="tabular-nums">
                    {formatAmount(r.amountTTC)}
                  </ProtoTd>
                  <ProtoTd>
                    <Badge variant="soft" tone={STATUS[r.status].tone} size="sm">
                      {STATUS[r.status].label}
                    </Badge>
                  </ProtoTd>
                  <ProtoTd align="right">
                    {r.status !== "ended" && (
                      <span className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="xs"
                          iconLeft={r.status === "active" ? <Pause /> : <Play />}
                          onClick={() => actions.updateRecurrence(r.id, { status: r.status === "active" ? "paused" : "active" })}
                        >
                          {r.status === "active" ? "Pause" : "Reprendre"}
                        </Button>
                        <Button variant="ghost" size="xs" tone="destructive" iconLeft={<Square />} onClick={() => actions.updateRecurrence(r.id, { status: "ended" })}>
                          Arrêter
                        </Button>
                      </span>
                    )}
                  </ProtoTd>
                </ProtoTr>
              ))}
            </tbody>
          </ProtoTable>
        )}
      </ProtoPage>
    </>
  );
}
