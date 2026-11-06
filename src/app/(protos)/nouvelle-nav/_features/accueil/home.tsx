"use client";

import Link from "next/link";
import { FileText, Folder, Inbox, Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { formatAmount } from "../../_data/format";
import { activeAccounts, balance, DOCUMENT_LABEL, realBalance, todoEvents } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { eventMeta } from "../inbox/event-meta";

/** Accueil minimal (V1) : une carte résumé par section, cliquable. Pas de graphique. */
export function Home() {
  const db = useDb();
  const todo = todoEvents(db);
  const waiting = db.invoices.filter((i) => ["sent", "accepted", "payment_pending"].includes(i.status));
  const waitingTotal = waiting.reduce((s, i) => s + i.amountTTC, 0);
  const accounts = activeAccounts(db);
  const hasReal = accounts.some((a) => a.type !== "manual");
  const total = hasReal ? realBalance(db, accounts) : accounts.reduce((s, a) => s + balance(db, a.id), 0);
  const docs = db.documents.slice(0, 3);

  return (
    <>
      <ProtoTopBar title="Accueil" />
      <ProtoPage>
        <h2 className="text-heading-lg text-foreground">Bonjour Camille</h2>
        <div className="grid grid-cols-2 gap-4">
          <Summary
            href={routes.boite}
            icon={<Inbox />}
            title="Boîte de réception"
            figure={todo.length ? `${todo.length} à traiter` : "Tout est traité"}
          >
            {todo.slice(0, 3).map((e) => (
              <li key={e.id} className="truncate">
                {eventMeta(db, e).title}
              </li>
            ))}
          </Summary>
          <Summary
            href={routes.facturation}
            icon={<FileText />}
            title="Facturation"
            figure={formatAmount(waitingTotal)}
            caption={`${waiting.length} facture${waiting.length > 1 ? "s" : ""} en attente de paiement`}
          >
            {db.invoices.filter((i) => i.status === "refused").length > 0 && (
              <li className="text-destructive">
                {db.invoices.filter((i) => i.status === "refused").length} facture refusée à corriger
              </li>
            )}
          </Summary>
          <Summary href={routes.comptes} icon={<Landmark />} title="Comptes" figure={accounts.length ? formatAmount(total) : "Aucun compte"} caption={hasReal ? "Solde de tes comptes bancaires" : "Saisie manuelle"}>
            {accounts.map((a) => (
              <li key={a.id} className="flex justify-between gap-4">
                <span className="truncate">{a.name}</span>
                <span className="tabular-nums text-foreground">{formatAmount(balance(db, a.id))}</span>
              </li>
            ))}
          </Summary>
          <Summary
            href={routes.documents}
            icon={<Folder />}
            title="Documents"
            figure={docs.length ? `${db.documents.length} documents` : "Aucun document"}
            caption="Derniers documents générés"
          >
            {docs.map((d) => (
              <li key={d.id} className="truncate">
                {DOCUMENT_LABEL[d.kind]} · {d.period}
              </li>
            ))}
          </Summary>
        </div>
      </ProtoPage>
    </>
  );
}

function Summary({
  href,
  icon,
  title,
  figure,
  caption,
  children,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  figure: string;
  caption?: string;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="gap-y-3">
        <div className="flex items-center gap-3">
          <DecorativeIcon icon={icon} size="sm" />
          <CardTitle>
            <CardLink asChild>
              <Link href={href}>{title}</Link>
            </CardLink>
          </CardTitle>
        </div>
        <p className="text-heading-lg tabular-nums text-foreground">{figure}</p>
        {caption && <CardDescription>{caption}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-1.5 text-body-sm text-muted-foreground">{children}</ul>
      </CardContent>
    </Card>
  );
}
