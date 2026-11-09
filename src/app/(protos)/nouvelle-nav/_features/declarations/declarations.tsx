"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarClock, Check, Copy, Landmark, Lock } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyContent, EmptyDescription } from "@/components/ui/empty";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { revenueFor, urssafEstimate, vatFor } from "../../_data/selectors";
import { actions, toast, useDb } from "../../_data/store";
import type { Declaration, DeclarationKind } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { ProtoPage, ProtoTopBar } from "../../_layout/top-bar";
import { ProtoTable, ProtoTd, ProtoTh, ProtoTr } from "../../_ui/table";
import { DeclarationFlow } from "./declaration-flow";

type Section = DeclarationKind | "sap";
const ALL_SECTIONS: { id: Section; label: string }[] = [
  { id: "urssaf", label: "URSSAF" },
  { id: "tva", label: "TVA" },
  { id: "ir", label: "Impôt sur le revenu" },
  { id: "sap", label: "Services à la personne" },
];

const STATUS: Record<Declaration["status"], { label: string; tone: "info" | "success" | "neutral" | "warning" }> = {
  upcoming: { label: "À venir", tone: "neutral" },
  ready: { label: "À déclarer", tone: "warning" },
  done: { label: "Déclarée", tone: "success" },
  elsewhere: { label: "Faite ailleurs", tone: "neutral" },
};

/**
 * Déclarations : URSSAF, TVA, impôt sur le revenu, dans la barre du haut (comme Facturation). Pour chacune, la
 * prochaine échéance avec ce qu'Abby a préparé, puis l'historique. Abby prépare, vous vérifiez et validez.
 */
export function Declarations() {
  const db = useDb();
  const params = useSearchParams();
  const SECTIONS = ALL_SECTIONS.filter((s) => s.id !== "sap" || db.company?.sap);
  const tab = (SECTIONS.find((s) => s.id === params.get("onglet"))?.id ?? "urssaf") as Section;
  const [flow, setFlow] = useState<Declaration | null>(null);
  const [connect, setConnect] = useState(false);
  const list = db.declarations.filter((d) => d.kind === tab).sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  const next = [...list].reverse().find((d) => d.status === "ready" || d.status === "upcoming");
  const history = list.filter((d) => d.status === "done" || d.status === "elsewhere");
  const franchise = db.company?.vatRegime !== "reel";
  const business = db.plan.tier === "business";

  return (
    <>
      <ProtoTopBar
        title="Déclarations"
        nav={
          <nav aria-label="Types de déclaration" className="flex items-stretch gap-1">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                href={s.id === "urssaf" ? routes.declarations : `${routes.declarations}?onglet=${s.id}`}
                aria-current={s.id === tab ? "page" : undefined}
                className={cn(
                  "relative flex items-center px-3 text-label-md outline-none transition-colors duration-fast focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset",
                  "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full",
                  s.id === tab ? "text-foreground after:bg-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        }
      />
      <ProtoPage>
        {tab === "urssaf" && !db.tax.urssafConnected && (
          <Alert
            tone="info"
            icon={<Landmark />}
            title="Connectez votre compte URSSAF"
            description="Abby déclare et paie vos cotisations pour vous, sans passer par autoentrepreneur.urssaf.fr."
            action={
              <Button variant="outline" size="sm" onClick={() => setConnect(true)}>
                Connecter
              </Button>
            }
          />
        )}
        {tab === "sap" ? (
          <NovaSection />
        ) : tab === "tva" && franchise ? (
          <Empty variant="outline">
            <EmptyContent>
              <EmptyDescription>
                Vous êtes en franchise de TVA : rien à déclarer. Abby surveille vos seuils et vous prévient avant de les dépasser (dans Analyses).
              </EmptyDescription>
            </EmptyContent>
          </Empty>
        ) : tab === "ir" && !business ? (
          <Alert
            tone="neutral"
            icon={<Lock />}
            title="Déclaration de revenus avec le plan Business"
            description="Abby calcule les cases de votre 2042-C-PRO à partir de votre chiffre d’affaires de l’année. Vous n’avez plus qu’à les reporter."
          />
        ) : (
          <>
            {next && <NextCard decl={next} onStart={() => (next.kind === "urssaf" && !db.tax.urssafConnected ? setConnect(true) : setFlow(next))} />}
            <section className="flex flex-col gap-3">
              <h2 className="text-label-md text-muted-foreground">Historique</h2>
              {history.length === 0 ? (
                <p className="text-body-sm text-muted-foreground">Aucune déclaration pour l’instant.</p>
              ) : (
                <ProtoTable>
                  <thead>
                    <tr>
                      <ProtoTh>Période</ProtoTh>
                      <ProtoTh>Déclarée le</ProtoTh>
                      {tab === "urssaf" && <ProtoTh align="right">Chiffre d’affaires</ProtoTh>}
                      <ProtoTh align="right">{tab === "tva" ? "TVA" : "Cotisations"}</ProtoTh>
                      <ProtoTh>Paiement</ProtoTh>
                      <ProtoTh>Statut</ProtoTh>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((d) => (
                      <ProtoTr key={d.id}>
                        <ProtoTd className="text-label-md">{d.period}</ProtoTd>
                        <ProtoTd className="text-muted-foreground">{formatDate(d.declaredAt)}</ProtoTd>
                        {tab === "urssaf" && (
                          <ProtoTd align="right" className="tabular-nums">
                            {d.base !== undefined ? formatAmount(d.base) : "—"}
                          </ProtoTd>
                        )}
                        <ProtoTd align="right" className="tabular-nums">
                          {d.amount !== undefined ? formatAmount(d.amount) : "—"}
                        </ProtoTd>
                        <ProtoTd className="text-muted-foreground">{d.status === "elsewhere" ? "—" : d.paidBy === "sepa" ? "Prélèvement" : "Par vous"}</ProtoTd>
                        <ProtoTd>
                          <Badge variant="soft" tone={STATUS[d.status].tone} size="sm">
                            {STATUS[d.status].label}
                          </Badge>
                        </ProtoTd>
                      </ProtoTr>
                    ))}
                  </tbody>
                </ProtoTable>
              )}
            </section>
          </>
        )}
      </ProtoPage>
      {flow && <DeclarationFlow decl={flow} onClose={() => setFlow(null)} />}
      {connect && <UrssafConnect onClose={() => setConnect(false)} />}
    </>
  );
}

function NextCard({ decl, onStart }: { decl: Declaration; onStart: () => void }) {
  const db = useDb();
  const ready = decl.status === "ready";
  const [now] = useState(() => Date.now());
  const days = Math.ceil((new Date(decl.dueDate).getTime() - now) / 86_400_000);
  const estimate =
    decl.kind === "urssaf"
      ? urssafEstimate(db, revenueFor(db, decl.start, decl.end).total).amount
      : decl.kind === "tva"
        ? vatFor(db, decl.start, decl.end).due
        : revenueFor(db, decl.start, decl.end).total;
  return (
    <section className="flex items-center gap-6 rounded-3xl bg-surface-subtle p-6">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-background text-foreground [&_svg]:icon-md">
        <CalendarClock />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex items-center gap-2 text-heading-sm text-foreground">
          {decl.kind === "ir" ? "Déclaration de revenus" : `Déclaration ${decl.kind === "tva" ? "de TVA" : "URSSAF"}`} · {decl.period}
          <Badge variant="soft" tone={STATUS[decl.status].tone} size="sm">
            {STATUS[decl.status].label}
          </Badge>
        </p>
        <p className="text-body-sm text-muted-foreground">
          {ready
            ? `Abby l’a préparée. À valider avant le ${formatDate(decl.dueDate)}${days >= 0 ? ` (dans ${days} jour${days > 1 ? "s" : ""})` : ""}.`
            : `Prête à la fin de la période. Échéance le ${formatDate(decl.dueDate)}.`}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className="text-body-xs text-muted-foreground">{decl.kind === "ir" ? "Chiffre d’affaires à ce jour" : ready ? "Montant estimé" : "Estimation à ce jour"}</span>
        <span className="text-heading-md tabular-nums text-foreground">{formatAmount(estimate)}</span>
      </div>
      <Button disabled={!ready} onClick={onStart}>
        Vérifier et déclarer
      </Button>
    </section>
  );
}

/** Connexion du compte URSSAF (une fois) : SIRET et date de naissance, puis mandat de prélèvement. */
function UrssafConnect({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const [birth, setBirth] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>Connecter votre compte URSSAF</DialogTitle>
        <DialogDescription>Abby utilise l’accès officiel de l’URSSAF (tierce déclaration). Vous pouvez le retirer à tout moment.</DialogDescription>
        <DialogBody className="gap-4">
          <Field label="SIRET">
            <Input value={db.company?.siret ?? ""} readOnly />
          </Field>
          <Field label="Date de naissance" hint="Pour vérifier que vous êtes bien le titulaire du compte.">
            <Input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} />
          </Field>
          <p className="text-body-sm text-muted-foreground">
            En continuant, vous autorisez aussi le prélèvement de vos cotisations (mandat SEPA) sur votre compte. Chaque prélèvement est annoncé avant.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            loading={busy}
            disabled={!birth}
            onClick={async () => {
              setBusy(true);
              const ok = await actions.updateTax({ urssafConnected: true, sepaMandate: true }, "Compte URSSAF connecté");
              setBusy(false);
              if (ok) onClose();
            }}
          >
            Connecter et autoriser
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Une valeur à reporter sur un site officiel, avec un bouton copier. */
export function CopyValue({ label, box, value, unit }: { label: string; box?: string; value: number; unit?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 inset-ring inset-ring-border">
      <span className="flex flex-col">
        <span className="text-body-sm text-foreground">{label}</span>
        {box && <span className="text-body-xs text-muted-foreground">Case {box}</span>}
      </span>
      <span className="flex items-center gap-2">
        <span className="text-label-md tabular-nums text-foreground">{unit ? `${String(value).replace(".", ",")} ${unit}` : formatAmount(value)}</span>
        <Button
          variant="ghost"
          size="xs"
          iconLeft={<Copy />}
          onClick={() => {
            void navigator.clipboard?.writeText(String(Math.round(value)));
            toast("Montant copié");
          }}
        >
          Copier
        </Button>
      </span>
    </div>
  );
}

/** NOVA : déclaration mensuelle de l'activité de services à la personne (heures, chiffre d'affaires, intervenants). */
function NovaSection() {
  const db = useDb();
  const [done, setDone] = useState<string[]>([]);
  const [now] = useState(() => new Date());
  const months = [0, 1, 2].map((k) => new Date(now.getFullYear(), now.getMonth() - 1 - k, 1));
  return (
    <>
      <p className="max-w-2xl text-body-md text-muted-foreground">
        Chaque mois, déclarez sur NOVA vos heures et votre chiffre d’affaires auprès des particuliers. Abby les calcule à partir de vos factures.
      </p>
      {months.map((m) => {
        const key = `${m.getFullYear()}-${m.getMonth()}`;
        const inv = db.invoices.filter((i) => {
          const c = db.contacts.find((x) => x.id === i.clientId);
          if (c?.type !== "particulier" || !i.date || i.status === "draft" || i.status === "cancelled") return false;
          const d = new Date(i.date);
          return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth();
        });
        const hours = inv.flatMap((i) => i.lines).filter((l) => /heure/.test(l.unit ?? "")).reduce((s, l) => s + l.quantity, 0);
        const total = inv.reduce((s, i) => s + i.amountTTC, 0);
        const label = m.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
        return (
          <section key={key} className="flex flex-col gap-3 rounded-2xl p-5 inset-ring inset-ring-border">
            <div className="flex items-center gap-3">
              <h2 className="text-heading-sm text-foreground first-letter:uppercase">{label}</h2>
              {done.includes(key) && (
                <Badge variant="soft" tone="success" size="sm">
                  Déclarée
                </Badge>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <CopyValue label="Heures d’intervention" value={hours} unit="h" />
              <CopyValue label="Chiffre d’affaires" value={total} />
              <CopyValue label="Intervenants" value={1} unit="personne" />
            </div>
            {!done.includes(key) && (
              <Button variant="secondary" className="self-start" onClick={() => (setDone((d) => [...d, key]), toast("Déclaration NOVA notée comme faite"))}>
                J’ai déclaré sur NOVA
              </Button>
            )}
          </section>
        );
      })}
    </>
  );
}

export function DoneMark() {
  return <Check aria-hidden className="icon-sm text-success-soft-foreground" />;
}
