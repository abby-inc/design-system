"use client";

import { useMemo, useState } from "react";
import { BookOpen, Ellipsis, FileBadge, FileDown, FileSpreadsheet, Percent, Scale, ScrollText } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Card, CardDescription, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";
import { formatAmount, formatDate } from "../../_data/format";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { declarationLabel } from "../declarations/declaration-shared";
import { DOCUMENT_LABEL, documentLines, documentYear } from "../../_data/selectors";
import { toast, useDb } from "../../_data/store";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import type { DocumentKind } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { Chips } from "../../_ui/chips";
import { EInvoicingSetup } from "./einvoicing-setup";
import { ReceivedInvoices } from "./received-invoices";

export const DOC_ICON: Record<DocumentKind, React.ReactNode> = {
  livre_recettes: <BookOpen />,
  livre_achats: <FileSpreadsheet />,
  tva: <Percent />,
  attestation: <FileBadge />,
  recap_annuel: <ScrollText />,
  compte_resultat: <Scale />,
};

/**
 * Documents : ce qu'Abby génère (livres, TVA, attestations) et ce qu'elle range (factures reçues). Les dossiers
 * sont des filtres en pastilles, pas une deuxième navigation.
 */
export function DocumentsGrid() {
  const db = useDb();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const raw = params.get("dossier");
  const folder = raw === "recues" || raw === "declarations" ? raw : "compta";
  const setFolder = (f: string) => router.replace(f === "compta" ? pathname : `${pathname}?dossier=${f}`, { scroll: false });
  const [setup, setSetup] = useState(false);
  const years = useMemo(() => [...new Set(db.documents.map(documentYear))].sort().reverse(), [db.documents]);
  const [year, setYear] = useState(years[0] ?? "");
  const docs = db.documents.filter((d) => documentYear(d) === (years.includes(year) ? year : years[0]));

  return (
    <>
      <ProtoTopBar
        title="Documents"
        actions={
          // Le FEC sert surtout à l'expert-comptable : disponible, mais rangé dans le menu.
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton variant="outline" icon={<Ellipsis />} aria-label="Plus d’actions" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem icon={<FileDown />} onSelect={() => toast(`FEC ${years[0] ?? new Date().getFullYear()} téléchargé (fichier des écritures comptables)`)}>
                Exporter le FEC
              </DropdownMenuItem>
              <DropdownMenuItem icon={<FileDown />} onSelect={() => toast("Export CSV des transactions téléchargé")}>
                Exporter les transactions (CSV)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <ProtoPage>
        <Chips
          legend="Dossier"
          options={[
            { value: "compta", label: "Documents comptables" },
            { value: "declarations", label: "Déclarations" },
            { value: "recues", label: `Factures reçues${db.received.length ? ` (${db.received.length})` : ""}` },
          ]}
          value={folder}
          onChange={setFolder}
        />
        {folder === "recues" ? (
          <ReceivedInvoices onActivate={() => setSetup(true)} />
        ) : folder === "declarations" ? (
          <FiledDeclarations />
        ) : (
        <>
        <p className="max-w-2xl text-body-md text-muted-foreground">
          Abby prépare vos documents comptables à partir de vos transactions confirmées. Ils se mettent à jour tout seuls.
        </p>
        {years.length === 0 ? (
          <Empty variant="outline" className="py-14">
            <EmptyMedia>
              <Picto name="folder" color="creme" size="md" />
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle>Pas encore de document</EmptyTitle>
              <EmptyDescription>
                Vos livres et attestations apparaissent ici dès vos premières transactions confirmées.
              </EmptyDescription>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <Chips legend="Année" options={years.map((y) => ({ value: y, label: y }))} value={years.includes(year) ? year : years[0]} onChange={setYear} />
            <div className="grid grid-cols-3 gap-4">
              {docs.map((d) => {
                const { lines } = documentLines(db, d);
                return (
                  <Card key={d.id}>
                    <CardHeader className="gap-y-3">
                      <DecorativeIcon icon={DOC_ICON[d.kind]} tone="highlight" />
                      <CardTitle>
                        <CardLink asChild>
                          <Link href={routes.document(d.id)}>{DOCUMENT_LABEL[d.kind]}</Link>
                        </CardLink>
                      </CardTitle>
                      <CardDescription>
                        {d.period} · {lines.length} ligne{lines.length > 1 ? "s" : ""}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </>
        )}
        {db.company?.sap && <SapCertificates />}
        </>
        )}
      </ProtoPage>
      {setup && <EInvoicingSetup onClose={() => setSetup(false)} />}
    </>
  );
}

/**
 * Services à la personne : l'attestation fiscale annuelle de chaque client particulier (crédit d'impôt), générée à
 * partir des factures payées. À envoyer avant le 31 mars.
 */
function SapCertificates() {
  const db = useDb();
  const year = new Date().getFullYear();
  const rows = db.contacts
    .filter((c) => c.kind === "client" && c.type === "particulier")
    .map((c) => ({
      c,
      total: db.invoices
        .filter((i) => i.clientId === c.id && i.status === "paid" && i.date && new Date(i.date).getFullYear() === year)
        .reduce((s, i) => s + i.amountTTC, 0),
    }))
    .filter((r) => r.total > 0);
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label-md text-muted-foreground">Attestations fiscales {year} (services à la personne)</h2>
      {rows.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">Aucune facture payée par un particulier cette année.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {rows.map(({ c, total }) => (
            <div key={c.id} className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 inset-ring inset-ring-border text-body-sm">
              <span className="text-foreground">{c.name}</span>
              <span className="tabular-nums text-muted-foreground">{formatAmount(total)} payés, crédit d’impôt {formatAmount(total / 2)}</span>
            </div>
          ))}
          <button
            type="button"
            className="self-start text-label-md text-primary underline-offset-4 hover:underline"
            onClick={() => toast(`${rows.length} attestation${rows.length > 1 ? "s" : ""} envoyée${rows.length > 1 ? "s" : ""} par e-mail`)}
          >
            Envoyer les attestations à vos clients
          </button>
        </div>
      )}
    </section>
  );
}

/**
 * Les déclarations déposées (URSSAF, TVA, revenus, NOVA), avec leur accusé. Celles à faire n'apparaissent pas ici :
 * elles arrivent dans la Boîte de réception quand elles sont prêtes.
 */
function FiledDeclarations() {
  const db = useDb();
  const filed = db.declarations.filter((d) => d.status === "done" || d.status === "elsewhere").sort((a, b) => (b.declaredAt ?? "").localeCompare(a.declaredAt ?? ""));
  if (filed.length === 0) {
    return (
      <Empty variant="outline">
        <EmptyContent>
          <EmptyDescription>Aucune déclaration déposée pour l’instant. Quand une déclaration est prête, Abby vous la propose dans la Boîte de réception.</EmptyDescription>
        </EmptyContent>
      </Empty>
    );
  }
  return (
    <ProtoTable>
      <thead>
        <tr>
          <ProtoTh>Déclaration</ProtoTh>
          <ProtoTh>Déposée le</ProtoTh>
          <ProtoTh align="right">Chiffre d’affaires</ProtoTh>
          <ProtoTh align="right">Montant</ProtoTh>
          <ProtoTh>Paiement</ProtoTh>
          <ProtoTh />
        </tr>
      </thead>
      <tbody>
        {filed.map((d) => (
          <ProtoTr key={d.id}>
            <ProtoTd className="text-label-md">{declarationLabel(d)}</ProtoTd>
            <ProtoTd className="text-muted-foreground">{formatDate(d.declaredAt)}</ProtoTd>
            <ProtoTd align="right" className="tabular-nums">
              {d.base !== undefined ? formatAmount(d.base) : "—"}
            </ProtoTd>
            <ProtoTd align="right" className="tabular-nums">
              {d.amount !== undefined ? formatAmount(d.amount) : "—"}
            </ProtoTd>
            <ProtoTd className="text-muted-foreground">{d.status === "elsewhere" ? "Faite hors d’Abby" : d.paidBy === "sepa" ? "Prélèvement" : "Par vous"}</ProtoTd>
            <ProtoTd align="right">
              {d.status === "done" && (
                <button type="button" className="text-label-md text-primary underline-offset-4 hover:underline" onClick={() => toast(`${declarationLabel(d)}.pdf téléchargé`)}>
                  Accusé PDF
                </button>
              )}
            </ProtoTd>
          </ProtoTr>
        ))}
      </tbody>
    </ProtoTable>
  );
}
