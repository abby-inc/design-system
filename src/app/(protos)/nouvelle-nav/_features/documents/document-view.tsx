"use client";

import { useRouter } from "next/navigation";
import { Download, FileOutput, Info, Send } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatAmount, formatDate } from "../../_data/format";
import { DOCUMENT_LABEL, documentLines } from "../../_data/selectors";
import { toast, useDb } from "../../_data/store";
import type { GeneratedDocument } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoTopBar } from "../../_layout/top-bar";
import { ProtoPaper } from "../../_ui/paper";

const VAT = 0.2;

export function DocumentView({ id }: { id: string }) {
  const db = useDb();
  const doc = db.documents.find((d) => d.id === id);
  if (!doc) {
    return (
      <>
        <ProtoTopBar title="Documents" backHref={routes.documents} />
        <div className="p-8">
          <Alert tone="warning" title="Document introuvable" />
        </div>
      </>
    );
  }
  return (
    <>
      <ProtoTopBar title={DOCUMENT_LABEL[doc.kind]} subtitle={doc.period} backHref={routes.documents} />
      <div className="flex min-h-0 flex-1 gap-8 bg-surface-subtle px-8 py-8">
        <div className="min-w-0 flex-1">
          <ProtoPaper>
            <Paper doc={doc} />
          </ProtoPaper>
        </div>
        <aside className="flex w-72 shrink-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="gap-2">
              <Button variant="primary" iconLeft={<Download />} onClick={() => toast("Téléchargement simulé", "info")}>
                Télécharger
              </Button>
              <Button variant="secondary" iconLeft={<FileOutput />} onClick={() => toast("Export simulé (CSV, FEC)", "info")}>
                Exporter
              </Button>
              <Button variant="secondary" iconLeft={<Send />} onClick={() => toast("Envoi simulé à votre comptable", "info")}>
                Envoyer à mon comptable
              </Button>
            </CardContent>
          </Card>
          <Alert
            tone="info"
            icon={<Info />}
            title="Une ligne à corriger ?"
            description="Modifiez la transaction dans Comptes. Cliquez sur une ligne pour l’ouvrir."
          />
        </aside>
      </div>
    </>
  );
}

function Paper({ doc }: { doc: GeneratedDocument }) {
  const db = useDb();
  const router = useRouter();
  const { lines, totalRecettes, totalAchats, byCategory } = documentLines(db, doc);
  const open = (txId: string, accountId: string) => router.push(routes.transaction(accountId, txId));

  const header = (
    <div className="mb-10 flex items-start justify-between border-b border-border pb-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading-lg">{DOCUMENT_LABEL[doc.kind]}</h2>
        <p className="text-body-sm text-muted-foreground">Période : {doc.period}</p>
      </div>
      <div className="text-right text-body-sm text-muted-foreground">
        <p className="text-label-md text-foreground">Camille Martin EI</p>
        <p>SIRET 912 345 678 00017</p>
        <p>12 rue de l’Exemple, 69001 Lyon</p>
      </div>
    </div>
  );

  const table = (
    <table className="w-full border-collapse text-body-sm">
      <thead>
        <tr className="border-b border-foreground text-left text-label-sm">
          <th className="py-2 pr-4">Date</th>
          <th className="py-2 pr-4">Libellé</th>
          <th className="py-2 pr-4">Catégorie</th>
          <th className="py-2 text-right">Montant</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((t) => (
          <tr
            key={t.key}
            onClick={() => open(t.id, t.accountId)}
            className="cursor-pointer border-b border-border transition-colors duration-fast hover:bg-highlight-subtle"
            title="Ouvrir la transaction dans Comptes"
          >
            <td className="py-2 pr-4 whitespace-nowrap">{formatDate(t.date)}</td>
            <td className="py-2 pr-4">{t.label}</td>
            <td className="py-2 pr-4 text-muted-foreground">{t.category}</td>
            <td className="py-2 text-right tabular-nums whitespace-nowrap">{formatAmount(Math.abs(t.amount))}</td>
          </tr>
        ))}
        {!lines.length && (
          <tr>
            <td colSpan={4} className="py-6 text-center text-muted-foreground">
              Aucune transaction confirmée sur cette période.
            </td>
          </tr>
        )}
      </tbody>
      <tfoot>
        <tr className="text-label-md">
          <td colSpan={3} className="pt-4">
            Total
          </td>
          <td className="pt-4 text-right tabular-nums">
            {formatAmount(doc.kind === "livre_achats" ? totalAchats : totalRecettes)}
          </td>
        </tr>
      </tfoot>
    </table>
  );

  if (doc.kind === "livre_recettes" || doc.kind === "livre_achats") {
    return (
      <>
        {header}
        {table}
      </>
    );
  }

  if (doc.kind === "tva") {
    const collectee = totalRecettes - totalRecettes / (1 + VAT);
    const deductible = totalAchats - totalAchats / (1 + VAT);
    const rows: [string, number][] = [
      ["Chiffre d’affaires encaissé TTC", totalRecettes],
      ["TVA collectée (20 %)", collectee],
      ["TVA déductible sur achats", deductible],
      ["TVA à payer", collectee - deductible],
    ];
    return (
      <>
        {header}
        <dl className="mb-10 flex flex-col">
          {rows.map(([k, v], i) => (
            <div key={k} className={`flex justify-between border-b border-border py-3 ${i === rows.length - 1 ? "text-label-lg" : ""}`}>
              <dt>{k}</dt>
              <dd className="tabular-nums">{formatAmount(v)}</dd>
            </div>
          ))}
        </dl>
        <p className="mb-3 text-label-md">Détail des opérations</p>
        {table}
      </>
    );
  }

  if (doc.kind === "attestation") {
    return (
      <>
        {header}
        <div className="flex flex-col gap-4 text-body-md">
          <p>Je soussignée, Camille Martin, entrepreneuse individuelle, atteste que le chiffre d’affaires encaissé par mon entreprise sur la période {doc.period} s’élève à :</p>
          <p className="py-4 text-center text-heading-lg tabular-nums">{formatAmount(totalRecettes)}</p>
          <p>Ce montant correspond aux recettes inscrites dans mon livre des recettes, tenu par Abby à partir des transactions confirmées.</p>
          <p className="pt-10">Fait à Lyon, le {formatDate(new Date().toISOString())}.</p>
          <p className="text-muted-foreground">Document généré par Abby (proto, données fictives).</p>
        </div>
      </>
    );
  }

  // Récapitulatif annuel
  return (
    <>
      {header}
      <div className="mb-10 grid grid-cols-3 gap-4">
        {[
          ["Recettes", totalRecettes],
          ["Dépenses", totalAchats],
          ["Résultat", totalRecettes - totalAchats],
        ].map(([k, v]) => (
          <div key={k as string} className="rounded-xl bg-surface-subtle p-4">
            <p className="text-body-sm text-muted-foreground">{k}</p>
            <p className="text-heading-md tabular-nums">{formatAmount(v as number)}</p>
          </div>
        ))}
      </div>
      <p className="mb-3 text-label-md">Par catégorie</p>
      <table className="w-full border-collapse text-body-sm">
        <tbody>
          {byCategory.map(([cat, v]) => (
            <tr key={cat} className="border-b border-border">
              <td className="py-2">{cat}</td>
              <td className="py-2 text-right tabular-nums">{formatAmount(v, { sign: true })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
