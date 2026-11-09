"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatAmount, formatDate } from "../../_data/format";
import { contactName, docTotals, isBillable, revenueFor, URSSAF_RATES, urssafEstimate, vatFor } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { Declaration } from "../../_data/types";
import { routes } from "../../_layout/routes";
import { Chips } from "../../_ui/chips";
import { CopyValue, declarationLabel } from "./declaration-shared";

const STEPS: Record<Declaration["kind"], string[]> = {
  urssaf: ["Chiffre d’affaires", "Cotisations", "Déclarer et payer"],
  tva: ["TVA collectée", "TVA déductible", "Déclarer"],
  ir: ["Montants à reporter"],
  nova: ["Montants à reporter"],
};

const num = (s: string) => Number(s.replace(/\s/g, "").replace(",", "."));

/**
 * Parcours de déclaration, en plein écran. Abby a tout préparé à partir des transactions ; chaque étape montre
 * d'où viennent les chiffres (lien vers les transactions) et laisse corriger. Le dernier pas déclare et paie.
 */
export function DeclarationFlow({ decl, onClose }: { decl: Declaration; onClose: () => void }) {
  const db = useDb();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const revenue = revenueFor(db, decl.start, decl.end);
  const [baseText, setBaseText] = useState(String(Math.round(revenue.total)));
  const base = num(baseText) || 0;
  const est = urssafEstimate(db, base);
  const vat = vatFor(db, decl.start, decl.end);
  const [pay, setPay] = useState<"sepa" | "self">(db.tax.sepaMandate ? "sepa" : "self");
  const steps = STEPS[decl.kind];
  const title = declarationLabel(decl);
  const amount = decl.kind === "urssaf" ? est.amount : decl.kind === "tva" ? vat.due : 0;

  const submit = async () => {
    const ok = await actions.submitDeclaration(decl.id, { amount, base: decl.kind === "urssaf" ? base : undefined, pay: decl.kind === "urssaf" ? pay : "self" });
    if (ok !== null) setDone(true);
  };

  const novaInvoices = db.invoices.filter((i) => {
    const c = db.contacts.find((x) => x.id === i.clientId);
    return c?.type === "particulier" && !!i.date && i.status !== "draft" && i.status !== "cancelled" && i.date >= decl.start && i.date.slice(0, 10) <= decl.end.slice(0, 10);
  });
  const novaHours = novaInvoices.flatMap((i) => i.lines).filter((l) => /heure/.test(l.unit ?? "")).reduce((s, l) => s + l.quantity, 0);
  const novaTotal = novaInvoices.reduce((s, i) => s + i.amountTTC, 0);
  const collectedInvoices = db.invoices.filter(
    (i) => isBillable(i) && i.vatRate && (i.payments ?? []).some((p) => p.date >= decl.start && p.date.slice(0, 10) <= decl.end.slice(0, 10)),
  );

  return (
    <div className="fixed inset-0 z-overlay flex flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border px-6">
        {step > 0 && !done && <IconButton variant="ghost" size="sm" icon={<ArrowLeft />} aria-label="Retour" onClick={() => setStep((s) => s - 1)} />}
        <h1 className="text-heading-sm text-foreground">{title}</h1>
        {steps.length > 1 && !done && (
          <ol className="ml-6 flex items-center gap-4">
            {steps.map((s, i) => (
              <li key={s} className={cn("flex items-center gap-2 text-label-sm", i <= step ? "text-foreground" : "text-muted-foreground")}>
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full",
                    i < step ? "bg-primary text-primary-foreground" : i === step ? "bg-muted inset-ring-2 inset-ring-primary" : "bg-muted",
                  )}
                >
                  {i < step ? <Check className="icon-xs" /> : i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        )}
        <IconButton variant="ghost" size="sm" className="ml-auto" icon={<X />} aria-label="Fermer" onClick={onClose} />
      </header>

      <div className="flex flex-1 justify-center overflow-y-auto px-6 py-10">
        <div className="flex w-full max-w-2xl flex-col gap-6">
          {done ? (
            <div className="flex flex-col items-center gap-4 pt-10 text-center">
              <DecorativeIcon icon={<Check />} tone="primary" size="lg" />
              <h2 className="text-heading-lg text-foreground">{decl.kind === "ir" || decl.kind === "nova" ? "C’est noté" : "Déclaration envoyée"}</h2>
              <p className="max-w-md text-body-md text-muted-foreground">
                {decl.kind === "urssaf"
                  ? pay === "sepa"
                    ? `${formatAmount(amount)} seront prélevés le ${formatDate(decl.dueDate)}. Le prélèvement apparaît déjà dans vos transactions à venir.`
                    : `Pensez à payer ${formatAmount(amount)} avant le ${formatDate(decl.dueDate)}.`
                  : decl.kind === "tva"
                    ? "Abby range la déclaration et le détail des factures et dépenses retenues dans Documents › Déclarations."
                    : "Elle est rangée dans Documents › Déclarations."}
              </p>
              <Button onClick={onClose}>Terminer</Button>
            </div>
          ) : decl.kind === "urssaf" && step === 0 ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-lg text-foreground">Votre chiffre d’affaires de {decl.period.toLowerCase()}</h2>
                <p className="text-body-md text-muted-foreground">
                  Les sommes encaissées sur la période (micro-entreprise : on déclare ce qui est encaissé, pas ce qui est facturé).
                </p>
              </div>
              <ul className="flex flex-col divide-y divide-border rounded-2xl inset-ring inset-ring-border">
                {revenue.tx.length === 0 && <li className="px-4 py-3 text-body-sm text-muted-foreground">Aucun encaissement sur la période : vous déclarerez 0 €.</li>}
                {revenue.tx.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-4 px-4 py-3 text-body-sm">
                    <button
                      type="button"
                      className="text-left text-foreground underline-offset-4 hover:underline"
                      onClick={() => router.push(routes.transaction(t.accountId, t.id))}
                    >
                      {t.label}
                      <span className="block text-body-xs text-muted-foreground">
                        {formatDate(t.date)} · {t.category}
                      </span>
                    </button>
                    <span className="tabular-nums text-foreground">{formatAmount(t.amount)}</span>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-[1fr_14rem] items-end gap-4">
                <p className="text-body-sm text-muted-foreground">
                  Il manque une recette, en espèces par exemple ? Ajoutez-la dans votre saisie manuelle : elle sera comptée. Vous pouvez aussi corriger le total.
                </p>
                <Field label="Chiffre d’affaires déclaré">
                  <Input inputMode="decimal" append="€" value={baseText} onChange={(e) => setBaseText(e.target.value)} />
                </Field>
              </div>
              <div className="flex gap-3">
                <Button onClick={() => setStep(1)}>C’est bon</Button>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    const ok = await actions.declaredElsewhere(decl.id);
                    if (ok !== null) onClose();
                  }}
                >
                  J’ai déjà déclaré ailleurs
                </Button>
              </div>
            </>
          ) : decl.kind === "urssaf" && step === 1 ? (
            <>
              <h2 className="text-heading-lg text-foreground">Vos cotisations</h2>
              <dl className="flex flex-col gap-2 rounded-2xl bg-muted p-5 text-body-sm">
                <Row label="Chiffre d’affaires déclaré">{formatAmount(base)}</Row>
                <Row label={`Taux ${URSSAF_RATES[db.tax.activity].label}`}>{(URSSAF_RATES[db.tax.activity].rate * 100).toFixed(1).replace(".", ",")} %</Row>
                {db.tax.acre && <Row label="ACRE (première année)">taux divisé par 2</Row>}
                {db.tax.versementLiberatoire && <Row label="Versement libératoire de l’impôt">+ {(URSSAF_RATES[db.tax.activity].vl * 100).toFixed(1).replace(".", ",")} %</Row>}
                <Row label="Cotisations à payer" strong>
                  {formatAmount(est.amount)}
                </Row>
              </dl>
              <p className="text-body-sm text-muted-foreground">Le taux suit votre activité et vos options (Paramètres › Comptabilité et déclarations).</p>
              <Button className="self-start" onClick={() => setStep(2)}>
                Continuer
              </Button>
            </>
          ) : decl.kind === "urssaf" ? (
            <>
              <h2 className="text-heading-lg text-foreground">Déclarer et payer {formatAmount(est.amount)}</h2>
              <Chips
                legend="Paiement"
                options={[
                  ...(db.tax.sepaMandate ? [{ value: "sepa" as const, label: `Prélèvement le ${formatDate(decl.dueDate)}` }] : []),
                  { value: "self" as const, label: "Je paierai moi-même" },
                ]}
                value={pay}
                onChange={setPay}
              />
              <Alert
                tone="info"
                title="Abby transmet votre déclaration à l’URSSAF"
                description="Vous recevez l’accusé de réception dans votre boîte, et la déclaration est rangée dans Documents."
              />
              <Button className="self-start" onClick={submit}>
                Déclarer {pay === "sepa" ? "et programmer le prélèvement" : ""}
              </Button>
            </>
          ) : decl.kind === "tva" && step === 0 ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-lg text-foreground">TVA collectée : {formatAmount(vat.collected)}</h2>
                <p className="text-body-md text-muted-foreground">La TVA de vos factures encaissées sur la période ({db.tax.vatMethod === "encaissements" ? "TVA sur les encaissements" : "TVA sur les débits"}).</p>
              </div>
              <ul className="flex flex-col divide-y divide-border rounded-2xl inset-ring inset-ring-border">
                {collectedInvoices.length === 0 && <li className="px-4 py-3 text-body-sm text-muted-foreground">Aucune facture encaissée sur la période.</li>}
                {collectedInvoices.map((i) => (
                  <li key={i.id} className="flex justify-between gap-4 px-4 py-3 text-body-sm">
                    <span className="text-foreground">
                      {i.number} · {contactName(db, i.clientId)}
                    </span>
                    <span className="tabular-nums text-foreground">{formatAmount(docTotals(i).vat)}</span>
                  </li>
                ))}
              </ul>
              <Button className="self-start" onClick={() => setStep(1)}>
                Continuer
              </Button>
            </>
          ) : decl.kind === "tva" && step === 1 ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-lg text-foreground">TVA déductible : {formatAmount(vat.deductible)}</h2>
                <p className="text-body-md text-muted-foreground">La TVA de vos dépenses professionnelles, d’après les taux posés sur vos transactions.</p>
              </div>
              <ul className="flex max-h-80 flex-col divide-y divide-border overflow-y-auto rounded-2xl inset-ring inset-ring-border">
                {vat.deductibleTx.map((t) => (
                  <li key={t.id} className="flex justify-between gap-4 px-4 py-3 text-body-sm">
                    <span className="text-foreground">
                      {t.label}
                      <span className="block text-body-xs text-muted-foreground">
                        {formatDate(t.date)} · TVA {t.vatRate} % {t.hasReceipt ? "" : "· justificatif manquant"}
                      </span>
                    </span>
                    <span className="tabular-nums text-foreground">{formatAmount((Math.abs(t.amount) * t.vatRate!) / (100 + t.vatRate!))}</span>
                  </li>
                ))}
              </ul>
              {vat.deductibleTx.some((t) => !t.hasReceipt) && (
                <Alert tone="warning" title="Des dépenses n’ont pas de justificatif" description="Sans facture, la TVA n’est pas déductible en cas de contrôle. Ajoutez-les dans Comptes." />
              )}
              <Button className="self-start" onClick={() => setStep(2)}>
                Continuer
              </Button>
            </>
          ) : decl.kind === "tva" ? (
            <>
              <h2 className="text-heading-lg text-foreground">{vat.due >= 0 ? `TVA à payer : ${formatAmount(vat.due)}` : `Crédit de TVA : ${formatAmount(-vat.due)}`}</h2>
              <p className="text-body-md text-muted-foreground">Reportez ces montants sur votre déclaration CA3, sur impots.gouv.fr. Le paiement se fait au même endroit.</p>
              <div className="flex flex-col gap-2">
                <CopyValue label="Ventes et prestations (HT)" box="A1" value={Math.round(vat.collected / 0.2)} />
                <CopyValue label="Base imposable au taux de 20 %" box="08" value={Math.round(vat.collected / 0.2)} />
                <CopyValue label="TVA déductible sur autres biens et services" box="20" value={vat.deductible} />
                {vat.due >= 0 ? <CopyValue label="TVA nette due" box="28" value={vat.due} /> : <CopyValue label="Crédit de TVA" box="23" value={-vat.due} />}
              </div>
              {vat.due < 0 && <p className="text-body-sm text-muted-foreground">Vous pouvez demander le remboursement de ce crédit avec le formulaire 3519, ou le reporter sur la prochaine déclaration.</p>}
              <Button className="self-start" onClick={submit}>
                J’ai déposé ma déclaration
              </Button>
            </>
          ) : decl.kind === "nova" ? (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-lg text-foreground">Votre activité de {decl.period.toLowerCase()} sur NOVA</h2>
                <p className="text-body-md text-muted-foreground">Calculée à partir de vos factures aux particuliers. Reportez ces montants sur nova.entreprises.gouv.fr.</p>
              </div>
              <CopyValue label="Heures d’intervention" value={novaHours} unit="h" />
              <CopyValue label="Chiffre d’affaires" value={novaTotal} />
              <CopyValue label="Intervenants" value={1} unit="personne" />
              <Button className="self-start" onClick={submit}>
                J’ai déclaré sur NOVA
              </Button>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-lg text-foreground">Vos montants pour la 2042-C-PRO</h2>
                <p className="text-body-md text-muted-foreground">
                  Chiffre d’affaires encaissé en {decl.period.replace("Revenus ", "")}. L’administration applique elle-même l’abattement forfaitaire.
                </p>
              </div>
              <CopyValue
                label={db.tax.activity === "bnc" ? "Recettes BNC (micro)" : db.tax.activity === "bic_vente" ? "Ventes de marchandises (micro BIC)" : "Prestations de services (micro BIC)"}
                box={db.tax.activity === "bnc" ? "5HQ" : db.tax.activity === "bic_vente" ? "5KO" : "5KP"}
                value={revenue.total}
              />
              {db.tax.versementLiberatoire && (
                <Alert tone="info" title="Versement libératoire" description="Votre impôt a déjà été payé avec vos cotisations : déclarez le chiffre d’affaires, il ne sera pas imposé une seconde fois." />
              )}
              <Button className="self-start" onClick={submit}>
                J’ai reporté les montants
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, strong, children }: { label: string; strong?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className={strong ? "text-label-md text-foreground" : "text-muted-foreground"}>{label}</dt>
      <dd className={cn("tabular-nums", strong ? "text-heading-sm text-foreground" : "text-foreground")}>{children}</dd>
    </div>
  );
}
