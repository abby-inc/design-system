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
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { ArticlesList, ClientsList } from "./contacts-articles";
import { SalesEmptyState } from "./empty-states";
import { FacturationLayout, type FacturationSection } from "./facturation-layout";
import { InvoiceList, visibleInvoices, type DocType, type Period } from "./invoice-list";
import { InvoicePanel } from "./invoice-panel";
import { TestModeBanner } from "./test-mode-banner";

const QUOTE_STATUS = { draft: "Brouillon", sent: "Envoyé", signed: "Signé" } as const;
const CREATE: Record<FacturationSection, string> = {
  factures: "Nouvelle facture",
  devis: "Nouveau devis",
  clients: "Nouveau client",
  articles: "Nouvel article",
};
const SOON: Record<FacturationSection, string> = {
  factures: "",
  devis: "La création de devis",
  clients: "La création de clients depuis cette page (déjà possible dans une facture)",
  articles: "La création d’articles",
};
const SECTION_IDS: FacturationSection[] = ["factures", "devis", "clients", "articles"];
const DOC_TYPES: DocType[] = ["all", "invoices", "credits"];
const BUCKETS: InvoiceBucket[] = ["open", "overdue", "paid", "draft"];
const PERIODS: Period[] = ["all", "30d", "quarter", "year"];

const soon = (what: string) => toast(`${what} arrive dans une prochaine version.`, "info");

/**
 * Facturation : 4 sections (Factures, Devis, Clients, Articles) dans la barre du haut, à côté du titre, et un seul
 * bouton principal qui suit la section. Les avoirs sont dans Factures. L'état de la vue vit dans l'URL (onglet, filtre, période, facture ouverte) : un lien la rouvre telle quelle.
 */
export function SalesDocuments() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const tabParam = params.get("onglet") as FacturationSection | null;
  const tab = tabParam && SECTION_IDS.includes(tabParam) ? tabParam : "factures";
  const typeParam = params.get("type") as DocType | null;
  const docType = typeParam && DOC_TYPES.includes(typeParam) ? typeParam : "all";
  const bucketParam = params.get("filtre") as InvoiceBucket | null;
  const bucket = bucketParam && BUCKETS.includes(bucketParam) ? bucketParam : null;
  const periodParam = params.get("periode") as Period | null;
  const period = periodParam && PERIODS.includes(periodParam) ? periodParam : "all";
  const openId = params.get("facture");
  const [query, setQuery] = useState("");
  // Changer de section repart d'une recherche vide.
  const [queryTab, setQueryTab] = useState(tab);
  if (queryTab !== tab) {
    setQueryTab(tab);
    setQuery("");
  }

  const setParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const create = (t: FacturationSection) => (t === "factures" ? router.push(routes.nouvelleFacture) : soon(SOON[t]));

  // Panneau de détail : précédente / suivante dans la liste affichée (filtres compris), sans les brouillons
  // qui s'ouvrent en page.
  const ordered = visibleInvoices(db, { bucket, period, query }).filter((i) => i.status !== "draft");
  const opened =
    tab === "factures" ? (db.invoices.find((i) => i.id === openId && i.status !== "draft") ?? null) : null;
  const index = opened ? ordered.indexOf(opened) : -1;
  const position =
    index >= 0 ? { index, total: ordered.length, prev: ordered[index - 1]?.id, next: ordered[index + 1]?.id } : undefined;

  const clients = db.contacts.filter((c) => c.kind === "client");
  const counts: Record<FacturationSection, number> = {
    factures: db.invoices.length + db.creditNotes.length,
    devis: db.quotes.length,
    clients: clients.length,
    articles: db.articles.length,
  };

  return (
    <FacturationLayout
      current={tab}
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
            {CREATE[tab]}
          </Button>
        </>
      }
    >
      {db.billingMode === "test" && db.invoices.length > 0 && <TestModeBanner />}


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
          docType={docType}
          onDocType={(t) => setParam({ type: t === "all" ? null : t })}
          query={query}
          onQuery={setQuery}
          selectedId={opened?.id}
          onSelect={(i) => (i.status === "draft" ? router.push(routes.facture(i.id)) : setParam({ facture: i.id }))}
        />
      ) : (
        <SimpleList
          rows={db.quotes.map((q) => ({
            id: q.id,
            cells: [q.number, contactName(db, q.clientId), formatDate(q.date)],
            amount: q.amountTTC,
            status: QUOTE_STATUS[q.status],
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
