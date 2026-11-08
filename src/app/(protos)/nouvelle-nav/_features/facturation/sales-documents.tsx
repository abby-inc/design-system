"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, Ellipsis, Hash, Palette, Plus, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { formatDate } from "../../_data/format";
import { contactName, type InvoiceBucket } from "../../_data/selectors";
import { toast, useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoAmount } from "../../_ui/amount";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { ProtoTabs } from "../../_ui/tabs";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { ArticlesList, ClientsList } from "./contacts-articles";
import { SalesEmptyState, type SalesTab } from "./empty-states";
import { FacturationLayout } from "./facturation-layout";
import { InvoiceList, visibleInvoices, type Period } from "./invoice-list";
import { InvoicePanel } from "./invoice-panel";
import { TestModeBanner } from "./test-mode-banner";

const QUOTE_STATUS = { draft: "Brouillon", sent: "Envoyé", signed: "Signé" } as const;
type Tab = SalesTab | "clients" | "articles";
// Une seule rangée d'onglets : les documents, puis ce qui sert à les remplir (clients, articles).
const TABS: { id: Tab; label: string; create: string }[] = [
  { id: "factures", label: "Factures", create: "Nouvelle facture" },
  { id: "devis", label: "Devis", create: "Nouveau devis" },
  { id: "commandes", label: "Bons de commande", create: "Nouveau bon de commande" },
  { id: "avoirs", label: "Avoirs", create: "Nouvel avoir" },
  { id: "clients", label: "Clients", create: "Nouveau client" },
  { id: "articles", label: "Articles", create: "Nouvel article" },
];
const SOON: Record<Tab, string> = {
  factures: "",
  devis: "La création de devis",
  commandes: "La création de bons de commande",
  avoirs: "La création d’avoirs",
  clients: "La création de clients depuis cet onglet (déjà possible dans une facture)",
  articles: "La création d’articles",
};
const BUCKETS: InvoiceBucket[] = ["open", "overdue", "paid", "draft"];
const PERIODS: Period[] = ["all", "30d", "quarter", "year"];

const soon = (what: string) => toast(`${what} arrive dans une prochaine version.`, "info");

/**
 * Facturation : une seule rangée d'onglets (Factures, Devis, Bons de commande, Avoirs, puis Clients et Articles)
 * et un seul bouton principal, dans la barre du haut, qui suit l'onglet. L'état de la vue vit dans l'URL (onglet, filtre, période, facture ouverte) : un lien la rouvre telle quelle.
 */
export function SalesDocuments() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const tabParam = params.get("onglet") as Tab | null;
  const tab = TABS.find((t) => t.id === tabParam)?.id ?? "factures";
  const bucketParam = params.get("filtre") as InvoiceBucket | null;
  const bucket = bucketParam && BUCKETS.includes(bucketParam) ? bucketParam : null;
  const periodParam = params.get("periode") as Period | null;
  const period = periodParam && PERIODS.includes(periodParam) ? periodParam : "all";
  const openId = params.get("facture");
  const [query, setQuery] = useState("");

  const setParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const create = (t: Tab) => (t === "factures" ? router.push(routes.nouvelleFacture) : soon(SOON[t]));

  // Panneau de détail : précédente / suivante dans la liste affichée (filtres compris), sans les brouillons
  // qui s'ouvrent en page.
  const ordered = visibleInvoices(db, { bucket, period, query }).filter((i) => i.status !== "draft");
  const opened =
    tab === "factures" ? (db.invoices.find((i) => i.id === openId && i.status !== "draft") ?? null) : null;
  const index = opened ? ordered.indexOf(opened) : -1;
  const position =
    index >= 0 ? { index, total: ordered.length, prev: ordered[index - 1]?.id, next: ordered[index + 1]?.id } : undefined;

  const clients = db.contacts.filter((c) => c.kind === "client");
  const counts: Record<Tab, number> = {
    factures: db.invoices.length,
    devis: db.quotes.length,
    commandes: 0, // pas encore dans le modèle de données
    avoirs: db.creditNotes.length,
    clients: clients.length,
    articles: db.articles.length,
  };

  return (
    <FacturationLayout
      actions={
        <>
          {/* Actions secondaires rangées dans un menu, au lieu de 4 boutons-icônes comme dans le produit actuel. */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton variant="outline" icon={<Ellipsis />} aria-label="Plus d’actions" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem icon={<Upload />} onSelect={() => soon("L’import de factures")}>
                Importer des factures
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Download />} onSelect={() => soon("L’export")}>
                Exporter
              </DropdownMenuItem>
              <div role="separator" className="-mx-2 my-2 h-px bg-border" />
              <DropdownMenuItem icon={<Hash />} onSelect={() => soon("La numérotation")}>
                Numérotation des documents
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Palette />} onSelect={() => soon("La personnalisation")}>
                Personnaliser mes documents
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button iconLeft={<Plus />} onClick={() => create(tab)}>
            {TABS.find((t) => t.id === tab)!.create}
          </Button>
        </>
      }
    >
      {db.billingMode === "test" && db.invoices.length > 0 && <TestModeBanner />}

      <ProtoTabs
        tabs={TABS.map((t) => ({ id: t.id, label: t.label, count: counts[t.id] || undefined }))}
        value={tab}
        onChange={(id) => {
          setQuery("");
          setParam({ onglet: id === "factures" ? null : id, filtre: null, periode: null, facture: null });
        }}
      />

      {tab === "clients" || tab === "articles" ? (
        counts[tab] === 0 ? (
          <Empty variant="outline">
            <EmptyContent>
              <EmptyDescription>
                {tab === "clients" ? "Aucun client pour l’instant. Ils s’ajoutent aussi depuis une facture." : "Aucun article pour l’instant."}
              </EmptyDescription>
            </EmptyContent>
          </Empty>
        ) : tab === "clients" ? (
          <ClientsList clients={clients} />
        ) : (
          <ArticlesList articles={db.articles} withVat={db.invoices.some((i) => i.vatRate)} />
        )
      ) : counts[tab] === 0 ? (
        <SalesEmptyState tab={tab} onCreate={() => create(tab)} />
      ) : tab === "factures" ? (
        <InvoiceList
          db={db}
          bucket={bucket}
          onBucket={(b) => setParam({ filtre: b })}
          period={period}
          onPeriod={(p) => setParam({ periode: p === "all" ? null : p })}
          query={query}
          onQuery={setQuery}
          selectedId={opened?.id}
          onSelect={(i) => (i.status === "draft" ? router.push(routes.facture(i.id)) : setParam({ facture: i.id }))}
        />
      ) : tab === "devis" ? (
        <SimpleList
          rows={db.quotes.map((q) => ({
            id: q.id,
            cells: [q.number, contactName(db, q.clientId), formatDate(q.date)],
            amount: q.amountTTC,
            status: QUOTE_STATUS[q.status],
          }))}
        />
      ) : (
        <SimpleList
          rows={db.creditNotes.map((a) => ({
            id: a.id,
            cells: [a.number, contactName(db, a.clientId), formatDate(a.date)],
            amount: -a.amountTTC,
            status: `Sur ${a.invoiceNumber}`,
          }))}
        />
      )}

      <InvoicePanel
        invoice={opened}
        position={position}
        onClose={() => setParam({ facture: null })}
        onNavigate={(id) => setParam({ facture: id })}
      />
    </FacturationLayout>
  );
}

function SimpleList({ rows }: { rows: { id: string; cells: string[]; amount: number; status: string }[] }) {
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
