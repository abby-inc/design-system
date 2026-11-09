"use client";

import { useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatAmount } from "../../_data/format";
import { useDb } from "../../_data/store";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { Chips } from "../../_ui/chips";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { analytics, thresholds, type Range } from "./metrics";

/**
 * Analyses : où en est l'activité. Une rangée de filtres, quatre chiffres clés, un graphique recettes / dépenses par
 * mois (survol, légende, tableau des chiffres), les tops, et le suivi des plafonds. L'historique long demande Pro.
 */
export function Analyses() {
  const db = useDb();
  const [range, setRange] = useState<Range>("12m");
  const [now] = useState(() => new Date());
  const pro = db.plan.tier === "pro" || db.plan.tier === "business";
  const effective: Range = !pro && range !== "3m" ? "3m" : range;
  const a = useMemo(() => analytics(db, effective, now), [db, effective, now]);
  const th = thresholds(db, now);
  const [table, setTable] = useState(false);

  return (
    <>
      <ProtoTopBar title="Analyses" />
      <ProtoPage>
        <div className="flex items-center gap-3">
          <Chips
            legend="Période"
            options={[
              { value: "3m", label: "3 derniers mois" },
              { value: "12m", label: "12 derniers mois" },
              { value: "year", label: "Cette année" },
            ]}
            value={range}
            onChange={(v) => setRange(v as Range)}
          />
          {!pro && range !== "3m" && (
            <Badge variant="soft" tone="highlight" size="sm" iconLeft={<Lock aria-hidden />}>
              Historique complet avec Pro
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-4 gap-4">
          <Kpi label="Recettes" value={a.income} />
          <Kpi label="Dépenses" value={a.expenses} />
          <Kpi label="Résultat" value={a.result} />
          <Kpi label="Cotisations estimées" value={a.contributions} hint="Sur les recettes de la période" />
        </div>

        <section className="flex flex-col gap-4 rounded-2xl p-6 inset-ring inset-ring-border [--viz-in:var(--cyan-500)] [--viz-out:var(--orange-500)] dark:[--viz-in:var(--cyan-600)] dark:[--viz-out:var(--orange-600)]">
          <div className="flex items-center gap-4">
            <h2 className="text-heading-sm text-foreground">Recettes et dépenses par mois</h2>
            <div className="ml-auto flex items-center gap-4 text-body-sm text-muted-foreground" aria-hidden>
              <Legend swatch="bg-(--viz-in)" label="Recettes" />
              <Legend swatch="bg-(--viz-out)" label="Dépenses" />
            </div>
            <Button variant="ghost" size="xs" onClick={() => setTable((t) => !t)}>
              {table ? "Voir le graphique" : "Voir les chiffres"}
            </Button>
          </div>
          {table ? (
            <ProtoTable>
              <thead>
                <tr>
                  <ProtoTh>Mois</ProtoTh>
                  <ProtoTh align="right">Recettes</ProtoTh>
                  <ProtoTh align="right">Dépenses</ProtoTh>
                  <ProtoTh align="right">Résultat</ProtoTh>
                </tr>
              </thead>
              <tbody>
                {a.months.map((m) => (
                  <ProtoTr key={m.key}>
                    <ProtoTd>{m.label}</ProtoTd>
                    <ProtoTd align="right" className="tabular-nums">
                      {formatAmount(m.income)}
                    </ProtoTd>
                    <ProtoTd align="right" className="tabular-nums">
                      {formatAmount(m.expenses)}
                    </ProtoTd>
                    <ProtoTd align="right" className="tabular-nums">
                      {formatAmount(m.income - m.expenses)}
                    </ProtoTd>
                  </ProtoTr>
                ))}
              </tbody>
            </ProtoTable>
          ) : (
            <BarChart months={a.months} />
          )}
        </section>

        <div className="grid grid-cols-3 gap-4">
          <Top title="Meilleurs clients" rows={a.topClients} empty="Aucune facture sur la période." />
          <Top title="Principales dépenses" rows={a.topExpenses} empty="Aucune dépense sur la période." />
          <Top title="Ce que vous vendez le plus" rows={a.topItems} empty="Aucune vente facturée sur la période." />
        </div>

        <section className="flex flex-col gap-4 rounded-2xl p-6 inset-ring inset-ring-border">
          <h2 className="text-heading-sm text-foreground">Vos seuils cette année</h2>
          <Gauge label={th.micro.label} value={th.revenue} limit={th.micro.limit} />
          {th.vat.applies && <Gauge label={th.vat.label} value={th.revenue} limit={th.vat.limit} />}
          {th.vat.applies && th.revenue / th.vat.limit > 0.8 && (
            <Alert
              tone="warning"
              title="Vous approchez du seuil de franchise de TVA"
              description="Au-delà, vous facturerez la TVA dès le premier jour de dépassement. Abby passera vos documents en TVA et préparera vos déclarations."
            />
          )}
        </section>
      </ProtoPage>
    </>
  );
}

function Kpi({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl p-4 inset-ring inset-ring-border">
      <span className="text-body-sm text-muted-foreground">{label}</span>
      <span className="text-heading-md tabular-nums text-foreground">{formatAmount(value)}</span>
      {hint && <span className="text-body-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("size-2.5 rounded-sm", swatch)} />
      {label}
    </span>
  );
}

/**
 * Barres groupées recettes / dépenses. Couleurs validées (cyan / orange : 500 en clair, 600 en sombre), extrémités
 * arrondies posées sur la ligne de base, 2 px d'écart entre barres, survol par mois avec infobulle.
 */
function BarChart({ months }: { months: { key: string; label: string; income: number; expenses: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expenses]));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const H = 220;
  return (
    <div className="relative flex gap-3">
      <div className="relative w-14 shrink-0" style={{ height: H }} aria-hidden>
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2 text-body-xs tabular-nums text-muted-foreground" style={{ top: H - (t / top) * H }}>
            {t >= 1000 ? `${t / 1000} k` : t}
          </span>
        ))}
      </div>
      <div className="relative flex-1">
        <div className="absolute inset-x-0 top-0" style={{ height: H }} aria-hidden>
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-border" style={{ top: H - (t / top) * H }} />
          ))}
        </div>
        <div className="relative flex items-end" style={{ height: H }} role="img" aria-label="Recettes et dépenses par mois (le tableau des chiffres est disponible)">
          {months.map((m, i) => (
            <div
              key={m.key}
              className={cn("relative flex h-full flex-1 items-end justify-center gap-0.5 rounded-md", hover === i && "bg-muted")}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div className="w-3 rounded-t bg-(--viz-in)" style={{ height: (m.income / top) * H }} />
              <div className="w-3 rounded-t bg-(--viz-out)" style={{ height: (m.expenses / top) * H }} />
              {hover === i && (
                <div className="pointer-events-none absolute bottom-full z-10 mb-2 flex w-44 flex-col gap-1 rounded-xl bg-popover p-3 text-body-xs text-popover-foreground shadow-lg inset-ring inset-ring-border">
                  <span className="text-label-sm">{m.label}</span>
                  <span className="flex justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-sm bg-(--viz-in)" /> Recettes
                    </span>
                    <span className="tabular-nums">{formatAmount(m.income)}</span>
                  </span>
                  <span className="flex justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="size-2 rounded-sm bg-(--viz-out)" /> Dépenses
                    </span>
                    <span className="tabular-nums">{formatAmount(m.expenses)}</span>
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2 flex" aria-hidden>
          {months.map((m) => (
            <span key={m.key} className="flex-1 text-center text-body-xs text-muted-foreground">
              {m.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function niceStep(max: number) {
  const raw = max / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? raw;
}

function Top({ title, rows, empty }: { title: string; rows: { name: string; value: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="flex flex-col gap-3 rounded-2xl p-5 inset-ring inset-ring-border">
      <h2 className="text-label-md text-foreground">{title}</h2>
      {rows.length === 0 && <p className="text-body-sm text-muted-foreground">{empty}</p>}
      {rows.map((r) => (
        <div key={r.name} className="flex flex-col gap-1">
          <div className="flex justify-between gap-3 text-body-sm">
            <span className="truncate text-foreground">{r.name}</span>
            <span className="tabular-nums text-foreground">{formatAmount(r.value)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}

function Gauge({ label, value, limit }: { label: string; value: number; limit: number }) {
  const pct = Math.min(100, (value / limit) * 100);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-body-sm">
        <span className="text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {formatAmount(value)} sur {formatAmount(limit)} · {Math.round(pct)} %
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div className={cn("h-full rounded-full", pct > 80 ? "bg-warning" : "bg-primary")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
