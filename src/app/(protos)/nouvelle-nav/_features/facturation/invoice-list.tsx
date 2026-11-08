"use client";

import { useMemo } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { Empty, EmptyActions, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { amountHT, contactName, daysOverdue, inBucket, type InvoiceBucket } from "../../_data/selectors";
import type { CreditNote, Db, Invoice } from "../../_data/types";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { InvoiceStatusBadge } from "./status";

const BUCKETS: { id: InvoiceBucket; label: string; hint: string }[] = [
  { id: "open", label: "À encaisser", hint: "Envoyées, dans les délais" },
  { id: "overdue", label: "En retard", hint: "Échéance dépassée" },
  { id: "paid", label: "Encaissées", hint: "30 derniers jours" },
  { id: "draft", label: "Brouillons", hint: "Pas encore envoyés" },
];

export type Period = "all" | "30d" | "quarter" | "year";
export type DocType = "all" | "invoices" | "credits";
const DOC_TYPES: { id: DocType; label: string }[] = [
  { id: "all", label: "Factures et avoirs" },
  { id: "invoices", label: "Factures" },
  { id: "credits", label: "Avoirs" },
];
const PERIODS: { id: Period; label: string }[] = [
  { id: "all", label: "Toutes les dates" },
  { id: "30d", label: "30 derniers jours" },
  { id: "quarter", label: "Ce trimestre" },
  { id: "year", label: "Cette année" },
];

function inPeriod(inv: { date?: string }, period: Period, now = new Date()) {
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

/** Les factures affichées, dans l'ordre de la liste : brouillons en haut, puis de la plus récente à la plus ancienne. */
export function visibleInvoices(
  db: Db,
  { bucket, period, query }: { bucket: InvoiceBucket | null; period: Period; query: string },
  now = new Date(),
) {
  return [...db.invoices]
    .sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999"))
    .filter((i) => inPeriod(i, period, now) && (!bucket || inBucket(i, bucket, now)) && matches(db, i, query));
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
  docType,
  onDocType,
  query,
  onQuery,
  selectedId,
  onSelect,
}: {
  db: Db;
  bucket: InvoiceBucket | null;
  onBucket: (b: InvoiceBucket | null) => void;
  period: Period;
  onPeriod: (p: Period) => void;
  docType: DocType;
  onDocType: (t: DocType) => void;
  query: string;
  onQuery: (q: string) => void;
  selectedId?: string;
  onSelect: (inv: Invoice) => void;
}) {
  const now = useMemo(() => new Date(), []);
  // Les avoirs se lisent avec les factures qu'ils annulent. Un filtre de carte (À encaisser…) ne vise que les factures.
  const invoices = docType === "credits" ? [] : visibleInvoices(db, { bucket, period, query }, now);
  const credits =
    docType === "invoices" || bucket
      ? []
      : db.creditNotes.filter(
          (c) =>
            inPeriod(c, period, now) &&
            (!query || norm([c.number, c.invoiceNumber, contactName(db, c.clientId), String(c.amountTTC)].join("|")).includes(norm(query))),
        );
  type Row = { kind: "invoice"; inv: Invoice; at: string } | { kind: "credit"; credit: CreditNote; at: string };
  const visible: Row[] = [
    ...invoices.map((inv) => ({ kind: "invoice" as const, inv, at: inv.date ?? "9999" })),
    ...credits.map((credit) => ({ kind: "credit" as const, credit, at: credit.date })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const filtered = !!bucket || !!query || period !== "all" || docType !== "all";

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {BUCKETS.map((b) => {
          const list = db.invoices.filter((i) => inBucket(i, b.id, now));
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
            onChange={(e) => onQuery(e.target.value)}
            clearable
            onClear={() => onQuery("")}
          />
        </div>
        {db.creditNotes.length > 0 && (
          <div className="w-52">
            <Select value={docType} onValueChange={(v) => onDocType(v as DocType)} aria-label="Type de document">
              {DOC_TYPES.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.label}
                </SelectItem>
              ))}
            </Select>
          </div>
        )}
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
              onQuery("");
              onBucket(null);
              onPeriod("all");
              onDocType("all");
            }}
          >
            Effacer les filtres
          </Button>
        )}
        <p className="ml-auto text-body-sm text-muted-foreground">
          {visible.length} document{visible.length > 1 ? "s" : ""}
        </p>
      </div>

      {visible.length === 0 ? (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyTitle>{bucket === "overdue" && !query ? "Aucune facture en retard" : "Aucun document"}</EmptyTitle>
            <EmptyDescription>
              {bucket === "overdue" && !query
                ? "Tes clients paient dans les temps."
                : "Aucun document ne correspond à ces filtres."}
            </EmptyDescription>
          </EmptyContent>
          <EmptyActions>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onQuery("");
                onBucket(null);
                onPeriod("all");
                onDocType("all");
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
            {visible.map((row) => {
              if (row.kind === "credit") {
                const c = row.credit;
                return (
                  <ProtoTr key={c.id}>
                    <ProtoTd className="text-label-md">{c.number}</ProtoTd>
                    <ProtoTd>{contactName(db, c.clientId)}</ProtoTd>
                    <ProtoTd className="text-muted-foreground">{formatDate(c.date)}</ProtoTd>
                    <ProtoTd className="text-muted-foreground">Annule {c.invoiceNumber}</ProtoTd>
                    <ProtoTd align="right">
                      <span className="text-label-md tabular-nums">{formatAmount(-c.amountTTC)}</span>
                    </ProtoTd>
                    <ProtoTd>
                      <Badge variant="soft" size="sm">
                        Avoir
                      </Badge>
                    </ProtoTd>
                  </ProtoTr>
                );
              }
              const i = row.inv;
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
