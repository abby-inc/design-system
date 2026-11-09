"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, ChartColumn, FileText, Inbox, Landmark, Percent } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardLink, CardTitle } from "@/components/ui/card";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { activeAccounts, balance, contactName, daysOverdue, isBillable, remainingDue, todoEvents, totalBalance, vatFor } from "../../_data/selectors";
import { useDb } from "../../_data/store";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { analytics, thresholds } from "../analyses/metrics";
import { eventMeta } from "../inbox/event-meta";

/**
 * Accueil : ce qui demande une action d'abord (À faire), puis l'argent (trésorerie, ce mois-ci, à encaisser),
 * puis les échéances et les seuils. Chaque carte mène à sa section.
 */
export function Home() {
  const db = useDb();
  const [now] = useState(() => new Date());
  const todo = todoEvents(db);
  const accounts = activeAccounts(db);
  const month = analytics(db, "3m", now).months.at(-1);
  const open = db.invoices
    .filter((i) => isBillable(i) && ["sent", "accepted", "payment_pending"].includes(i.status))
    .sort((a, b) => daysOverdue(b, now) - daysOverdue(a, now) || (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const openTotal = open.reduce((s, i) => s + remainingDue(i), 0);
  const deadlines = db.declarations
    .filter((d) => d.status === "ready" || d.status === "upcoming")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);
  const th = thresholds(db, now);
  const q = Math.floor(now.getMonth() / 3);
  const vat = vatFor(db, new Date(now.getFullYear(), q * 3, 1).toISOString(), now.toISOString());
  const hour = now.getHours();
  // Une déclaration prête se traite depuis son événement de la Boîte de réception.
  const readyEvent = (declId: string) => {
    const ev = db.inbox.find((e) => e.kind === "declaration_ready" && e.refId === declId);
    return ev ? `${routes.boite}?e=${ev.id}` : routes.boite;
  };
  const name = db.company?.name?.split(" ")[0] || "Camille";

  return (
    <>
      <ProtoTopBar title="Accueil" />
      <ProtoPage>
        <div className="flex flex-col gap-1">
          <h2 className="text-heading-lg text-foreground">
            {hour < 18 ? "Bonjour" : "Bonsoir"} {name}
          </h2>
          <p className="text-body-md text-muted-foreground">{now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Tile href={routes.boite} icon={<Inbox />} title="À faire" className="col-span-2" figure={todo.length ? `${todo.length} à traiter` : "Rien à faire"}>
            {todo.slice(0, 4).map((e) => (
              <li key={e.id}>
                <Link href={`${routes.boite}?e=${e.id}`} className="relative z-10 flex items-center justify-between gap-3 hover:text-foreground">
                  <span className="truncate">{eventMeta(db, e).title}</span>
                  <ArrowRight aria-hidden className="icon-sm shrink-0" />
                </Link>
              </li>
            ))}
            {todo.length === 0 && <li>Abby s’occupe du reste. Revenez quand une action vous attend.</li>}
          </Tile>

          <Tile href={routes.comptes} icon={<Landmark />} title="Trésorerie" figure={accounts.length ? formatAmount(totalBalance(db, accounts)) : "Aucun compte"}>
            {accounts.map((a) => (
              <li key={a.id} className="flex justify-between gap-4">
                <span className="truncate">{a.name}</span>
                <span className="tabular-nums text-foreground">{formatAmount(balance(db, a.id))}</span>
              </li>
            ))}
          </Tile>

          <Tile href={routes.analyses} icon={<ChartColumn />} title="Ce mois-ci" figure={formatAmount((month?.income ?? 0) - (month?.expenses ?? 0))} caption="Résultat du mois">
            <li className="flex justify-between">
              <span>Recettes</span>
              <span className="tabular-nums text-foreground">{formatAmount(month?.income ?? 0)}</span>
            </li>
            <li className="flex justify-between">
              <span>Dépenses</span>
              <span className="tabular-nums text-foreground">{formatAmount(month?.expenses ?? 0)}</span>
            </li>
          </Tile>

          <Tile href={routes.facturation} icon={<FileText />} title="À encaisser" figure={formatAmount(openTotal)} caption={`${open.length} facture${open.length > 1 ? "s" : ""}`}>
            {open.slice(0, 4).map((i) => {
              const late = daysOverdue(i, now);
              return (
                <li key={i.id}>
                  <Link href={`${routes.facturation}?facture=${i.id}`} className="relative z-10 flex justify-between gap-3 hover:text-foreground">
                    <span className="truncate">
                      {contactName(db, i.clientId)}
                      {late > 0 && <span className="text-destructive"> · {late} j de retard</span>}
                    </span>
                    <span className="tabular-nums text-foreground">{formatAmount(remainingDue(i))}</span>
                  </Link>
                </li>
              );
            })}
          </Tile>

          <Tile href={`${routes.documents}?dossier=declarations`} icon={<CalendarCheck />} title="Prochaines échéances" figure={deadlines.length ? formatDate(deadlines[0].dueDate) : "Aucune"}>
            {deadlines.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3">
                <span className="truncate">
                  {d.kind === "urssaf" ? "URSSAF" : d.kind === "tva" ? "TVA" : "Impôt"} · {d.period}
                </span>
                {d.status === "ready" ? (
                  <Link href={readyEvent(d.id)} className="relative z-10">
                    <Badge variant="soft" tone="warning" size="sm">
                      À déclarer
                    </Badge>
                  </Link>
                ) : (
                  <span className="tabular-nums">{formatDate(d.dueDate)}</span>
                )}
              </li>
            ))}
            {deadlines.length === 0 && <li>Connectez votre compte URSSAF (Paramètres) pour qu’Abby suive vos échéances.</li>}
          </Tile>

          <Tile
            href={routes.analyses}
            icon={<ChartColumn />}
            title="Plafond micro-entreprise"
            figure={`${Math.round((th.revenue / th.micro.limit) * 100)} %`}
            caption={`${formatAmount(th.revenue)} sur ${formatAmount(th.micro.limit)} cette année`}
          >
            <li>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (th.revenue / th.micro.limit) * 100)}%` }} />
              </div>
            </li>
          </Tile>

          {db.company?.vatRegime === "reel" && (
            <Tile href={`${routes.documents}?dossier=declarations`} icon={<Percent />} title="TVA du trimestre" figure={formatAmount(vat.due)} caption="À ce jour, collectée moins déductible">
              <li className="flex justify-between">
                <span>Collectée</span>
                <span className="tabular-nums text-foreground">{formatAmount(vat.collected)}</span>
              </li>
              <li className="flex justify-between">
                <span>Déductible</span>
                <span className="tabular-nums text-foreground">{formatAmount(vat.deductible)}</span>
              </li>
            </Tile>
          )}
        </div>
      </ProtoPage>
    </>
  );
}

function Tile({
  href,
  icon,
  title,
  figure,
  caption,
  className,
  children,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  figure: string;
  caption?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Card className={cn(className)}>
      <CardHeader className="gap-y-2">
        <div className="flex items-center gap-3">
          <DecorativeIcon icon={icon} size="sm" />
          <CardTitle>
            <CardLink asChild>
              <Link href={href}>{title}</Link>
            </CardLink>
          </CardTitle>
        </div>
        <p className="text-heading-md tabular-nums text-foreground">{figure}</p>
        {caption && <p className="text-body-xs text-muted-foreground">{caption}</p>}
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-1.5 text-body-sm text-muted-foreground">{children}</ul>
      </CardContent>
    </Card>
  );
}
