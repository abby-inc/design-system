"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { amountHT, contactName, daysOverdue, inBucket, type InvoiceBucket } from "../../_data/selectors";
import type { Db, Invoice } from "../../_data/types";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { InvoiceStatusBadge } from "./status";

const BUCKETS: { id: InvoiceBucket; label: string; hint: string }[] = [
  { id: "open", label: "À encaisser", hint: "Envoyées, dans les délais" },
  { id: "overdue", label: "En retard", hint: "Échéance dépassée" },
  { id: "paid", label: "Encaissées", hint: "30 derniers jours" },
  { id: "draft", label: "Brouillons", hint: "Pas encore envoyés" },
];

export type Period = "all" | "30d" | "quarter" | "year";
const PERIODS: { id: Period; label: string }[] = [
  { id: "all", label: "Toutes les dates" },
  { id: "30d", label: "30 derniers jours" },
  { id: "quarter", label: "Ce trimestre" },
  { id: "year", label: "Cette année" },
];

function inPeriod(inv: Invoice, period: Period, now = new Date()) {
  if (period === "all") return true;
  // Un brouillon n'a pas de date d'émission : il reste visible, c'est du travail en cours.
  if (!inv.date) return true;
  const d = new Date(inv.date);
  if (period === "30d") return now.getTime() - d.getTime() <= 30 * 86_400_000;
  if (period === "year") return d.getFullYear() === now.getFullYear();
  const q = (m: number) => Math.floor(m / 3);
  return d.getFullYear() === now.getFullYear() && q(d.getMonth()) === q(now.getMonth());
}

/** Comparaison souple pour la recherche : sans accents, sans casse, montants « 1 450 », « 1450 » ou « 1450,00 ». */
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[\s  ]/g, "");

function matches(db: Db, inv: Invoice, q: string) {
  if (!q) return true;
  const hay = [inv.number ?? "brouillon", contactName(db, inv.clientId), String(inv.amountTTC), formatAmount(inv.amountTTC)]
    .map(norm)
    .join("|");
  return hay.includes(norm(q));
}

/**
 * Le répertoire des factures : 4 cartes résumé qui servent aussi de filtre, une recherche, une période, le tableau.
 * Cliquer une ligne ouvre le détail (panneau latéral), comme une transaction dans Comptes.
 */
export function InvoiceList({
  db,
  bucket,
  onBucket,
  period,
  onPeriod,
  selectedId,
  onSelect,
}: {
  db: Db;
  bucket: InvoiceBucket | null;
  onBucket: (b: InvoiceBucket | null) => void;
  period: Period;
  onPeriod: (p: Period) => void;
  selectedId?: string;
  onSelect: (inv: Invoice) => void;
}) {
  const [query, setQuery] = useState("");
  const now = useMemo(() => new Date(), []);

  // Tri : brouillons en haut (travail en cours), puis du plus récent au plus ancien.
  const sorted = useMemo(
    () => [...db.invoices].sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999")),
    [db.invoices],
  );
  const scoped = sorted.filter((i) => inPeriod(i, period, now));
  const visible = scoped.filter((i) => (!bucket || inBucket(i, bucket, now)) && matches(db, i, query));
  const filtered = !!bucket || !!query || period !== "all";

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {BUCKETS.map((b) => {
          const list = sorted.filter((i) => inBucket(i, b.id, now));
          const total = list.reduce((s, i) => s + i.amountTTC, 0);
          const active = bucket === b.id;
          return (
            <Card
              key={b.id}
              size="sm"
              variant={active ? "soft" : "outline"}
              className={cn(active && "inset-ring-2 inset-ring-primary")}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-label-md">
                  <CardLink asChild>
                    <button type="button" aria-pressed={active} onClick={() => onBucket(active ? null : b.id)}>
                      {b.label}
                    </button>
                  </CardLink>
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-label-sm",
                      b.id === "overdue" && list.length > 0
                        ? "bg-destructive-soft text-destructive-soft-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {list.length}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="gap-0.5">
                <p
                  className={cn(
                    "text-heading-sm tabular-nums",
                    b.id === "overdue" && list.length > 0 ? "text-destructive" : "text-foreground",
                  )}
                >
                  {formatAmount(total)}
                </p>
                <p className="text-body-xs text-muted-foreground">{b.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-80">
          <Input
            iconLeft={<Search />}
            placeholder="Rechercher par numéro, client, montant…"
            aria-label="Rechercher une facture"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            onClear={() => setQuery("")}
          />
        </div>
        <div className="w-52">
          <Select value={period} onValueChange={(v) => onPeriod(v as Period)} aria-label="Période">
            {PERIODS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </Select>
        </div>
        {filtered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery("");
              onBucket(null);
              onPeriod("all");
            }}
          >
            Effacer les filtres
          </Button>
        )}
        <p className="ml-auto text-body-sm text-muted-foreground">
          {visible.length} facture{visible.length > 1 ? "s" : ""}
        </p>
      </div>

      {visible.length === 0 ? (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyTitle>{bucket === "overdue" && !query ? "Aucune facture en retard" : "Aucune facture"}</EmptyTitle>
            <EmptyDescription>
              {bucket === "overdue" && !query
                ? "Tes clients paient dans les temps."
                : "Aucune facture ne correspond à ces filtres."}
            </EmptyDescription>
          </EmptyContent>
          <EmptyActions>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                onBucket(null);
                onPeriod("all");
              }}
            >
              Effacer les filtres
            </Button>
          </EmptyActions>
        </Empty>
      ) : (
        <ProtoTable>
          <thead>
            <tr>
              <ProtoTh>Numéro</ProtoTh>
              <ProtoTh>Client</ProtoTh>
              <ProtoTh>Émise le</ProtoTh>
              <ProtoTh>Échéance</ProtoTh>
              <ProtoTh align="right">Montant TTC</ProtoTh>
              <ProtoTh>Statut</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {visible.map((i) => {
              const late = daysOverdue(i, now);
              return (
                <ProtoTr key={i.id} interactive selected={i.id === selectedId} onClick={() => onSelect(i)}>
                  <ProtoTd className="text-label-md">
                    {/* Le numéro est le lien : la ligne reste atteignable au clavier. */}
                    <button
                      type="button"
                      className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(i);
                      }}
                    >
                      {i.number ?? <span className="text-muted-foreground">Brouillon</span>}
                    </button>
                  </ProtoTd>
                  <ProtoTd>{contactName(db, i.clientId)}</ProtoTd>
                  <ProtoTd className="text-muted-foreground">{formatDate(i.date)}</ProtoTd>
                  <ProtoTd>
                    {late > 0 ? (
                      <span className="flex flex-col">
                        <span className="text-label-md text-destructive">En retard de {late} j</span>
                        <span className="text-body-xs text-muted-foreground">{formatDate(i.dueDate)}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">{i.status === "paid" ? "—" : formatDate(i.dueDate)}</span>
                    )}
                  </ProtoTd>
                  <ProtoTd align="right">
                    <span className="flex flex-col items-end">
                      <span className="text-label-md tabular-nums">{formatAmount(i.amountTTC)}</span>
                      {i.vatRate ? (
                        <span className="text-body-xs text-muted-foreground tabular-nums">{formatAmount(amountHT(i))} HT</span>
                      ) : null}
                    </span>
                  </ProtoTd>
                  <ProtoTd>
                    <InvoiceStatusBadge status={i.status} />
                  </ProtoTd>
                </ProtoTr>
              );
            })}
          </tbody>
        </ProtoTable>
      )}
    </>
  );
}
