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
import {
  amountHT,
  contactName,
  daysOverdue,
  docType,
  inBucket,
  invoicedOnQuote,
  isBillable,
  paidAmount,
  quoteExpired,
  remainingDue,
  type InvoiceBucket,
} from "../../_data/selectors";
import type { Db, Invoice } from "../../_data/types";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { InvoiceStatusBadge } from "./status";

export type ListMode = "invoices" | "quotes";
export type QuoteBucket = "pending" | "to_invoice" | "closed" | "draft";
export type Bucket = InvoiceBucket | QuoteBucket;
export type Period = "all" | "30d" | "quarter" | "year";
export type DocType = "all" | "invoices" | "deposits" | "credits" | "archived";

const INVOICE_BUCKETS: { id: InvoiceBucket; label: string; hint: string }[] = [
  { id: "open", label: "À encaisser", hint: "Envoyées, dans les délais" },
  { id: "overdue", label: "En retard", hint: "Échéance dépassée" },
  { id: "paid", label: "Encaissées", hint: "30 derniers jours" },
  { id: "draft", label: "Brouillons", hint: "Pas encore envoyés" },
];
const QUOTE_BUCKETS: { id: QuoteBucket; label: string; hint: string }[] = [
  { id: "pending", label: "À signer", hint: "Envoyés, en attente du client" },
  { id: "to_invoice", label: "Signés à facturer", hint: "Reste à facturer" },
  { id: "closed", label: "Refusés ou expirés", hint: "À relancer ou classer" },
  { id: "draft", label: "Brouillons", hint: "Pas encore envoyés" },
];
const PERIODS: { id: Period; label: string }[] = [
  { id: "all", label: "Toutes les dates" },
  { id: "30d", label: "30 derniers jours" },
  { id: "quarter", label: "Ce trimestre" },
  { id: "year", label: "Cette année" },
];
const DOC_TYPES: { id: DocType; label: string }[] = [
  { id: "all", label: "Tous les documents" },
  { id: "invoices", label: "Factures" },
  { id: "deposits", label: "Acomptes" },
  { id: "credits", label: "Avoirs" },
  { id: "archived", label: "Archivés" },
];

function inPeriod(doc: { date?: string }, period: Period, now = new Date()) {
  if (period === "all") return true;
  // Un brouillon n'a pas de date d'émission : il reste visible, c'est du travail en cours.
  if (!doc.date) return true;
  const d = new Date(doc.date);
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

function matches(db: Db, d: Invoice, q: string) {
  if (!q) return true;
  const hay = [d.number ?? "brouillon", d.title ?? "", contactName(db, d.clientId), String(d.amountTTC), formatAmount(d.amountTTC)]
    .map(norm)
    .join("|");
  return hay.includes(norm(q));
}

/** Reste à facturer sur un devis signé (TTC). */
export function quoteRemaining(db: Db, q: Invoice) {
  const done = invoicedOnQuote(db, q.id).reduce((s, d) => s + d.amountTTC, 0);
  return Math.max(0, Math.round((q.amountTTC - done) * 100) / 100);
}

function inQuoteBucket(db: Db, q: Invoice, b: QuoteBucket, now: Date) {
  if (b === "draft") return q.status === "draft";
  if (b === "pending") return q.status === "sent" && !quoteExpired(q, now);
  if (b === "closed") return q.status === "declined" || quoteExpired(q, now);
  return q.status === "signed" && quoteRemaining(db, q) > 0;
}

function inMode(d: Invoice, mode: ListMode) {
  return mode === "quotes" ? docType(d) === "quote" : docType(d) !== "quote";
}

function matchesType(d: Invoice, t: DocType) {
  if (t === "archived") return !!d.archived;
  if (d.archived) return false;
  if (t === "all") return true;
  if (t === "credits") return docType(d) === "credit";
  if (t === "deposits") return docType(d) === "deposit";
  return docType(d) === "invoice";
}

function inAnyBucket(db: Db, d: Invoice, mode: ListMode, b: Bucket, now: Date) {
  return mode === "quotes" ? inQuoteBucket(db, d, b as QuoteBucket, now) : inBucket(d, b as InvoiceBucket, now);
}

/** Les documents affichés, dans l'ordre de la liste : brouillons en haut, puis du plus récent au plus ancien. */
export function visibleDocs(
  db: Db,
  { mode, bucket, period, query, type }: { mode: ListMode; bucket: Bucket | null; period: Period; query: string; type: DocType },
  now = new Date(),
) {
  return db.invoices
    .filter((d) => inMode(d, mode) && matchesType(d, mode === "quotes" ? (type === "archived" ? "archived" : "all") : type))
    .filter((d) => inPeriod(d, period, now) && (!bucket || inAnyBucket(db, d, mode, bucket, now)) && matches(db, d, query))
    .sort((a, b) => (b.date ?? "9999").localeCompare(a.date ?? "9999"));
}

/**
 * Le répertoire des factures ou des devis : 4 cartes résumé qui servent aussi de filtre, une recherche, des filtres,
 * le tableau. Cliquer une ligne ouvre le détail (panneau latéral), comme une transaction dans Comptes.
 */
export function InvoiceList({
  db,
  mode,
  bucket,
  onBucket,
  period,
  onPeriod,
  docType: type,
  onDocType,
  query,
  onQuery,
  selectedId,
  onSelect,
}: {
  db: Db;
  mode: ListMode;
  bucket: Bucket | null;
  onBucket: (b: Bucket | null) => void;
  period: Period;
  onPeriod: (p: Period) => void;
  docType: DocType;
  onDocType: (t: DocType) => void;
  query: string;
  onQuery: (q: string) => void;
  selectedId?: string;
  onSelect: (doc: Invoice) => void;
}) {
  const now = useMemo(() => new Date(), []);
  const visible = visibleDocs(db, { mode, bucket, period, query, type }, now);
  const filtered = !!bucket || !!query || period !== "all" || type !== "all";
  const buckets = mode === "quotes" ? QUOTE_BUCKETS : INVOICE_BUCKETS;
  const noun = mode === "quotes" ? "devis" : "document";
  const reset = () => {
    onQuery("");
    onBucket(null);
    onPeriod("all");
    onDocType("all");
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {buckets.map((b) => {
          const list = db.invoices.filter((d) => inMode(d, mode) && !d.archived && inAnyBucket(db, d, mode, b.id, now));
          const total = list.reduce(
            (s, d) => s + (b.id === "to_invoice" ? quoteRemaining(db, d) : b.id === "open" || b.id === "overdue" ? remainingDue(d) : d.amountTTC),
            0,
          );
          const active = bucket === b.id;
          const alert = (b.id === "overdue" || b.id === "closed") && list.length > 0;
          return (
            <Card key={b.id} size="sm" variant={active ? "soft" : "outline"} className={cn(active && "inset-ring-2 inset-ring-primary")}>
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
                      alert ? "bg-destructive-soft text-destructive-soft-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {list.length}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="gap-0.5">
                <p className={cn("text-heading-sm tabular-nums", b.id === "overdue" && list.length > 0 ? "text-destructive" : "text-foreground")}>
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
            placeholder={mode === "quotes" ? "Rechercher par numéro, client, objet…" : "Rechercher par numéro, client, montant…"}
            aria-label={mode === "quotes" ? "Rechercher un devis" : "Rechercher une facture"}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            clearable
            onClear={() => onQuery("")}
          />
        </div>
        {mode === "invoices" && (
          <div className="w-48">
            <Select value={type} onValueChange={(v) => onDocType(v as DocType)} aria-label="Type de document">
              {DOC_TYPES.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.label}
                </SelectItem>
              ))}
            </Select>
          </div>
        )}
        <div className="w-48">
          <Select value={period} onValueChange={(v) => onPeriod(v as Period)} aria-label="Période">
            {PERIODS.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </Select>
        </div>
        {filtered && (
          <Button variant="ghost" size="sm" onClick={reset}>
            Effacer les filtres
          </Button>
        )}
        <p className="ml-auto text-body-sm text-muted-foreground">
          {visible.length} {noun}
          {visible.length > 1 && noun !== "devis" ? "s" : ""}
        </p>
      </div>

      {visible.length === 0 ? (
        <Empty variant="outline">
          <EmptyContent>
            <EmptyTitle>{bucket === "overdue" && !query ? "Aucune facture en retard" : `Aucun ${noun}`}</EmptyTitle>
            <EmptyDescription>
              {bucket === "overdue" && !query ? "Vos clients paient dans les temps." : "Rien ne correspond à ces filtres."}
            </EmptyDescription>
          </EmptyContent>
          <EmptyActions>
            <Button variant="outline" size="sm" onClick={reset}>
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
              <ProtoTh>{mode === "quotes" ? "Émis le" : "Émise le"}</ProtoTh>
              <ProtoTh>{mode === "quotes" ? "Valable jusqu’au" : "Échéance"}</ProtoTh>
              <ProtoTh align="right">Montant TTC</ProtoTh>
              <ProtoTh>Statut</ProtoTh>
            </tr>
          </thead>
          <tbody>
            {visible.map((d) => (
              <Row key={d.id} db={db} doc={d} now={now} selected={d.id === selectedId} onSelect={() => onSelect(d)} />
            ))}
          </tbody>
        </ProtoTable>
      )}
    </>
  );
}

function Row({ db, doc: d, now, selected, onSelect }: { db: Db; doc: Invoice; now: Date; selected: boolean; onSelect: () => void }) {
  const type = docType(d);
  const late = daysOverdue(d, now);
  const credit = type === "credit";
  const partial = isBillable(d) && paidAmount(d) > 0 && remainingDue(d) > 0;
  const related = d.relatedId ? db.invoices.find((x) => x.id === d.relatedId) : undefined;
  const validUntil = type === "quote" && d.date && d.validityDays ? new Date(new Date(d.date).getTime() + d.validityDays * 86_400_000) : undefined;

  return (
    <ProtoTr interactive selected={selected} onClick={onSelect}>
      <ProtoTd className="text-label-md">
        {/* Le numéro est le lien : la ligne reste atteignable au clavier. */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-sm text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          {d.number ?? <span className="text-muted-foreground">Brouillon</span>}
          {(type === "deposit" || credit) && (
            <Badge variant="outline" size="sm">
              {credit ? "Avoir" : "Acompte"}
            </Badge>
          )}
        </button>
        {d.title && <span className="block truncate text-body-xs text-muted-foreground">{d.title}</span>}
      </ProtoTd>
      <ProtoTd>{contactName(db, d.clientId)}</ProtoTd>
      <ProtoTd className="text-muted-foreground">{formatDate(d.date)}</ProtoTd>
      <ProtoTd>
        {credit ? (
          <span className="text-muted-foreground">{related?.number ? `Sur ${related.number}` : "—"}</span>
        ) : validUntil ? (
          <span className={cn(quoteExpired(d, now) ? "text-warning-soft-foreground" : "text-muted-foreground")}>
            {formatDate(validUntil.toISOString())}
          </span>
        ) : late > 0 ? (
          <span className="flex flex-col">
            <span className="text-label-md text-destructive">En retard de {late} j</span>
            <span className="text-body-xs text-muted-foreground">{formatDate(d.dueDate)}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">{d.status === "paid" || type === "quote" ? "—" : formatDate(d.dueDate)}</span>
        )}
      </ProtoTd>
      <ProtoTd align="right">
        <span className="flex flex-col items-end">
          <span className="text-label-md tabular-nums">{formatAmount(credit ? -d.amountTTC : d.amountTTC)}</span>
          {partial ? (
            <span className="text-body-xs text-warning-soft-foreground tabular-nums">Reste {formatAmount(remainingDue(d))}</span>
          ) : type === "quote" && d.status === "signed" ? (
            <span className="text-body-xs text-muted-foreground tabular-nums">
              {quoteRemaining(db, d) > 0 ? `Reste à facturer ${formatAmount(quoteRemaining(db, d))}` : "Entièrement facturé"}
            </span>
          ) : d.vatRate ? (
            <span className="text-body-xs text-muted-foreground tabular-nums">{formatAmount(credit ? -amountHT(d) : amountHT(d))} HT</span>
          ) : null}
        </span>
      </ProtoTd>
      <ProtoTd>
        <InvoiceStatusBadge status={d.status} doc={d} />
      </ProtoTd>
    </ProtoTr>
  );
}
