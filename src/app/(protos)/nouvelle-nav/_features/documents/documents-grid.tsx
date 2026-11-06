"use client";

import { useMemo, useState } from "react";
import { BookOpen, FileBadge, FileSpreadsheet, Percent, ScrollText } from "lucide-react";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Picto } from "@/components/ui/picto";
import { DOCUMENT_LABEL, documentLines, documentYear } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import type { DocumentKind } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { Chips } from "../../_ui/chips";

export const DOC_ICON: Record<DocumentKind, React.ReactNode> = {
  livre_recettes: <BookOpen />,
  livre_achats: <FileSpreadsheet />,
  tva: <Percent />,
  attestation: <FileBadge />,
  recap_annuel: <ScrollText />,
};

/** Documents générés par Abby à partir des transactions. Aucun ne se crée à la main. */
export function DocumentsGrid() {
  const db = useDb();
  const years = useMemo(() => [...new Set(db.documents.map(documentYear))].sort().reverse(), [db.documents]);
  const [year, setYear] = useState(years[0] ?? "");
  const docs = db.documents.filter((d) => documentYear(d) === (years.includes(year) ? year : years[0]));

  return (
    <>
      <ProtoTopBar title="Documents" />
      <ProtoPage>
        <p className="max-w-2xl text-body-md text-muted-foreground">
          Abby prépare tes documents comptables à partir de tes transactions confirmées. Ils se mettent à jour tout seuls.
        </p>
        {years.length === 0 ? (
          <Empty variant="outline" className="py-14">
            <EmptyMedia>
              <Picto name="folder" color="creme" size="md" />
            </EmptyMedia>
            <EmptyContent>
              <EmptyTitle>Pas encore de document</EmptyTitle>
              <EmptyDescription>
                Tes livres et attestations apparaissent ici dès tes premières transactions confirmées.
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
      </ProtoPage>
    </>
  );
}
