"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, Ellipsis, Hash, Palette, Plus, Repeat, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { docType } from "../../_data/selectors";
import { toast, useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ArticlesView, ClientsView } from "./contacts-articles";
import { SalesEmptyState } from "./empty-states";
import { FacturationLayout, type FacturationSection } from "./facturation-layout";
import { InvoiceList, visibleDocs, type Bucket, type DocType, type Period } from "./invoice-list";
import { InvoicePanel } from "./invoice-panel";
import { TestModeBanner } from "./test-mode-banner";

const CREATE: Record<FacturationSection, string> = {
  factures: "Nouvelle facture",
  devis: "Nouveau devis",
  clients: "Nouveau client",
  articles: "Nouvel article",
};
const SECTION_IDS: FacturationSection[] = ["factures", "devis", "clients", "articles"];
const BUCKETS: Bucket[] = ["open", "overdue", "paid", "draft", "pending", "to_invoice", "closed"];
const PERIODS: Period[] = ["all", "30d", "quarter", "year"];
const DOC_TYPES: DocType[] = ["all", "invoices", "deposits", "credits", "archived"];

const soon = (what: string) => toast(`${what} arrive dans une prochaine version.`, "info");

/**
 * Facturation : 4 sections (Factures, Devis, Clients, Articles) dans la barre du haut, à côté du titre, et un seul
 * bouton principal qui suit la section. Les avoirs et les acomptes sont dans Factures. L'état de la vue vit dans
 * l'URL (section, filtre, période, document ouvert) : un lien la rouvre telle quelle.
 */
export function SalesDocuments() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const tabParam = params.get("onglet") as FacturationSection | null;
  const tab = tabParam && SECTION_IDS.includes(tabParam) ? tabParam : "factures";
  const mode = tab === "devis" ? "quotes" : "invoices";
  const bucketParam = params.get("filtre") as Bucket | null;
  const bucket = bucketParam && BUCKETS.includes(bucketParam) ? bucketParam : null;
  const periodParam = params.get("periode") as Period | null;
  const period = periodParam && PERIODS.includes(periodParam) ? periodParam : "all";
  const typeParam = params.get("type") as DocType | null;
  const type = typeParam && DOC_TYPES.includes(typeParam) ? typeParam : "all";
  const openId = params.get("facture");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  // Changer de section repart d'une recherche vide.
  const [queryTab, setQueryTab] = useState(tab);
  if (queryTab !== tab) {
    setQueryTab(tab);
    setQuery("");
    setCreating(false);
  }

  const setParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const create = () => {
    if (tab === "factures") router.push(routes.nouveauDocument("invoice"));
    else if (tab === "devis") router.push(routes.nouveauDocument("quote"));
    else setCreating(true);
  };

  // Panneau de détail : précédente / suivante dans la liste affichée (filtres compris), sans les brouillons
  // qui s'ouvrent dans l'éditeur.
  const ordered = mode === "quotes" || mode === "invoices" ? visibleDocs(db, { mode, bucket, period, query, type }).filter((d) => d.status !== "draft") : [];
  const opened =
    tab === "factures" || tab === "devis"
      ? (db.invoices.find((d) => d.id === openId && d.status !== "draft" && (docType(d) === "quote") === (tab === "devis")) ?? null)
      : null;
  const index = opened ? ordered.indexOf(opened) : -1;
  const position = index >= 0 ? { index, total: ordered.length, prev: ordered[index - 1]?.id, next: ordered[index + 1]?.id } : undefined;

  const docsInSection = db.invoices.filter((d) => (docType(d) === "quote") === (tab === "devis")).length;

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
              <DropdownMenuItem icon={<Repeat />} onSelect={() => router.push(`${routes.facturation}/recurrences`)}>
                Factures récurrentes
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Upload />} onSelect={() => soon("L’import de factures")}>
                Importer des factures
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Download />} onSelect={() => soon("L’export")}>
                Exporter
              </DropdownMenuItem>
              <div role="separator" className="-mx-2 my-2 h-px bg-border" />
              <DropdownMenuItem icon={<Hash />} onSelect={() => router.push(`${routes.parametres}/facturation`)}>
                Numérotation et mentions
              </DropdownMenuItem>
              <DropdownMenuItem icon={<Palette />} onSelect={() => router.push(`${routes.parametres}/facturation`)}>
                Personnaliser mes documents
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button iconLeft={<Plus />} onClick={create}>
            {CREATE[tab]}
          </Button>
        </>
      }
    >
      {db.billingMode === "test" && db.invoices.length > 0 && <TestModeBanner />}

      {tab === "clients" ? (
        <ClientsView creating={creating} onCreatingChange={setCreating} />
      ) : tab === "articles" ? (
        <ArticlesView creating={creating} onCreatingChange={setCreating} />
      ) : docsInSection === 0 ? (
        <SalesEmptyState tab={tab} onCreate={create} />
      ) : (
        <InvoiceList
          key={mode}
          db={db}
          mode={mode}
          bucket={bucket}
          onBucket={(b) => setParam({ filtre: b })}
          period={period}
          onPeriod={(p) => setParam({ periode: p === "all" ? null : p })}
          docType={type}
          onDocType={(t) => setParam({ type: t === "all" ? null : t })}
          query={query}
          onQuery={setQuery}
          selectedId={opened?.id}
          onSelect={(d) => (d.status === "draft" ? router.push(routes.facture(d.id)) : setParam({ facture: d.id }))}
        />
      )}

      <InvoicePanel invoice={opened} position={position} onClose={() => setParam({ facture: null })} onNavigate={(id) => setParam({ facture: id })} />
    </FacturationLayout>
  );
}
