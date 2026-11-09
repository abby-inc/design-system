"use client";

import { useState } from "react";
import { Check, FlaskConical, Rocket, X } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";
import { missingForRealBilling } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { BillingSettings } from "../../_data/types";
import { AppearanceFields, CompanyForm, NumberingFields } from "./company-form";
import { InvoicePreview } from "./invoice-preview";

type Step = "customize" | "company" | "mode" | "numbering";

const SAMPLE = [
  { label: "Prestation de conseil", quantity: 3, unitPrice: 80, unit: "heure" },
  { label: "Forfait découverte", quantity: 1, unitPrice: 150 },
];

/**
 * Onboarding facturation, avant la toute première facture (projet P-D-64) :
 * 1. personnaliser ses documents (une seule fois, passable) ;
 * 2. « À propos de votre entreprise » (recherche, saisie, en cours d'immatriculation) ;
 * 3. « Comment souhaitez-vous facturer ? » : mode test (exemples fournis) ou facturation réelle (profil complet exigé,
 *    choix définitif, numérotation).
 * Le document se construit à droite au fil des étapes.
 */
export function BillingOnboarding({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const db = useDb();
  const [step, setStep] = useState<Step>(db.settings.customized ? "company" : "customize");
  const [theme, setTheme] = useState(db.settings.theme);
  const [confirm, setConfirm] = useState<"test" | "real" | "blocked" | null>(null);
  const [highlight, setHighlight] = useState<string[] | undefined>();
  const [numbering, setNumbering] = useState(db.settings.numbering);
  // Les étapes sont fixées à l'ouverture : la personnalisation enregistrée ne doit pas renuméroter le parcours.
  const [steps] = useState<Step[]>(db.settings.customized ? ["company", "mode"] : ["customize", "company", "mode"]);
  const missing = missingForRealBilling(db.company);

  return (
    <div className="fixed inset-0 z-overlay flex flex-col bg-canvas">
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-background px-6">
        <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Fermer" onClick={onCancel} />
        <h1 className="text-heading-sm text-foreground">Votre première facture</h1>
        <ol className="ml-6 flex items-center gap-4">
          {steps.map((s, i) => {
            const at = steps.indexOf(step === "numbering" ? "mode" : step);
            return (
              <li key={s} className={cn("flex items-center gap-2 text-label-sm", i <= at ? "text-foreground" : "text-muted-foreground")}>
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full",
                    i < at ? "bg-primary text-primary-foreground" : i === at ? "bg-muted inset-ring-2 inset-ring-primary" : "bg-muted",
                  )}
                >
                  {i < at ? <Check className="icon-xs" /> : i + 1}
                </span>
                {{ customize: "Apparence", company: "Votre entreprise", mode: "Mode de facturation", numbering: "" }[s]}
              </li>
            );
          })}
        </ol>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="flex w-[600px] shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-background px-8 py-8">
          {step === "customize" && (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-md text-foreground">Personnalisez vos documents</h2>
                <p className="text-body-md text-muted-foreground">Votre logo et votre couleur sur chaque facture et chaque devis. Modifiable à tout moment dans les paramètres.</p>
              </div>
              <AppearanceFields value={theme} onChange={setTheme} />
              <div className="flex gap-3">
                <Button
                  onClick={async () => {
                    await actions.updateSettings({ theme, customized: true }, "");
                    setStep("company");
                  }}
                >
                  Continuer
                </Button>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await actions.updateSettings({ customized: true }, "");
                    setStep("company");
                  }}
                >
                  Passer
                </Button>
              </div>
            </>
          )}

          {step === "company" && (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-md text-foreground">À propos de votre entreprise</h2>
                <p className="text-body-md text-muted-foreground">Ces informations sont obligatoires sur vos factures. Abby les retrouve pour vous.</p>
              </div>
              {highlight && (
                <Alert tone="warning" title="Complétez votre profil pour facturer en réel" description={`Il manque : ${missing.join(", ")}.`} />
              )}
              <CompanyForm
                highlight={highlight}
                submitLabel="Continuer"
                onDone={() => {
                  setHighlight(undefined);
                  setStep("mode");
                }}
              />
            </>
          )}

          {step === "mode" && (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-md text-foreground">Comment souhaitez-vous facturer ?</h2>
                <p className="text-body-md text-muted-foreground">Choisissez comment émettre cette facture.</p>
              </div>
              <ModeCard
                icon={<FlaskConical />}
                title="Continuer en mode test"
                text="Votre facture ne sera pas envoyée. Idéal pour découvrir Abby sans risque."
                onClick={() => setConfirm("test")}
              />
              <ModeCard
                icon={<Rocket />}
                title="Passer en facturation réelle"
                text="Votre facture sera envoyée et aura une valeur légale."
                onClick={() => setConfirm(missing.length ? "blocked" : "real")}
              />
            </>
          )}

          {step === "numbering" && (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="text-heading-md text-foreground">Définissez la numérotation de vos documents</h2>
                <p className="text-body-md text-muted-foreground">Chaque type de document a sa suite, sans trou. Modifiable plus tard dans les paramètres, tant qu’aucun document n’est émis.</p>
              </div>
              <NumberingFields value={numbering} onChange={setNumbering} />
              <Button
                className="self-start"
                onClick={async () => {
                  const ok = await actions.setBillingMode("real", numbering);
                  if (ok !== null) onDone();
                }}
              >
                Valider la numérotation
              </Button>
            </>
          )}
        </div>

        <div className="min-w-0 flex-1 overflow-y-auto bg-surface-subtle px-10 py-8">
          <InvoicePreview lines={SAMPLE} term={db.settings.defaultTermDays} themeOverride={step === "customize" ? theme : undefined} />
        </div>
      </div>

      <Dialog open={confirm === "test"} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DecorativeIcon icon={<FlaskConical />} tone="highlight" size="lg" />
          <DialogTitle>Continuer en mode test ?</DialogTitle>
          <DialogDescription>Vous pourrez tester Abby librement, aucune facture ne sera envoyée à vos clients.</DialogDescription>
          <DialogBody>
            <ul className="flex flex-col gap-2 rounded-2xl bg-muted p-4 text-body-sm text-foreground">
              <li>Des clients et articles pré-enregistrés comme exemples</li>
              <li>Créez de vrais clients et articles : ils seront conservés pour plus tard</li>
              <li>Vos factures test n’ont aucune valeur légale</li>
            </ul>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Fermer
            </Button>
            <Button
              onClick={async () => {
                const ok = await actions.setBillingMode("test");
                if (ok !== null) onDone();
              }}
            >
              Oui, continuer en mode test
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm === "blocked"} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogTitle>Complétez votre profil</DialogTitle>
          <DialogDescription>Une facture réelle doit porter ces informations. Elles ne prennent qu’une minute.</DialogDescription>
          <DialogBody>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-body-sm text-foreground">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirm("test")}>
              Tester d’abord
            </Button>
            <Button
              onClick={() => {
                setHighlight(missing);
                setConfirm(null);
                setStep("company");
              }}
            >
              Compléter mon profil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirm === "real"} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DecorativeIcon icon={<Rocket />} tone="primary" size="lg" />
          <DialogTitle>Passer directement en facturation réelle ?</DialogTitle>
          <DialogDescription>
            Vos factures seront numérotées et envoyées à vos clients, avec une valeur légale. Ce choix est définitif : vous ne pourrez pas revenir au mode
            test.
          </DialogDescription>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Fermer
            </Button>
            <Button
              onClick={() => {
                setConfirm(null);
                setStep("numbering");
              }}
            >
              Oui, facturer en réel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ModeCard({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-start gap-4 rounded-2xl p-5 text-left outline-none inset-ring inset-ring-border transition-colors duration-fast hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <DecorativeIcon icon={icon} tone="highlight" />
      <span className="flex flex-col gap-1">
        <span className="text-heading-sm text-foreground">{title}</span>
        <span className="text-body-sm text-muted-foreground">{text}</span>
      </span>
    </button>
  );
}

/**
 * Passer en facturation réelle depuis la vue Facturation (D-2442) : information, profil complet exigé (D-2443),
 * confirmation de ce qui est conservé et de ce qui change, numérotation, succès.
 */
export function SwitchToReal({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const missing = missingForRealBilling(db.company);
  const [step, setStep] = useState<"info" | "profile" | "confirm" | "numbering" | "done">("info");
  const [numbering, setNumbering] = useState<BillingSettings["numbering"]>(() => ({
    invoice: { ...db.settings.numbering.invoice, next: 1 },
    quote: { ...db.settings.numbering.quote, next: 1 },
    credit: { ...db.settings.numbering.credit, next: 1 },
  }));

  if (step === "profile" || step === "numbering") {
    return (
      <div className="fixed inset-0 z-overlay flex flex-col bg-background">
        <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border px-6">
          <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Fermer" onClick={onClose} />
          <h1 className="text-heading-sm text-foreground">{step === "profile" ? "Complétez votre profil" : "Numérotation de vos documents"}</h1>
        </header>
        <div className="flex flex-1 justify-center overflow-y-auto px-6 py-10">
          <div className="flex w-full max-w-2xl flex-col gap-6">
            {step === "profile" ? (
              <>
                <Alert tone="warning" title="Une facture réelle doit porter ces informations" description={`Il manque : ${missing.join(", ")}.`} />
                <CompanyForm highlight={missing} submitLabel="Continuer" onDone={() => setStep(missingForRealBilling(db.company).length ? "profile" : "confirm")} />
              </>
            ) : (
              <>
                <p className="text-body-md text-muted-foreground">Vos factures réelles commencent à ce numéro. Les numéros des factures test ne sont pas repris.</p>
                <NumberingFields value={numbering} onChange={setNumbering} />
                <Button
                  className="self-start"
                  onClick={async () => {
                    const ok = await actions.setBillingMode("real", numbering);
                    if (ok !== null) setStep("done");
                  }}
                >
                  Valider la numérotation
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Dialog open onOpenChange={(o) => !o && step !== "done" && onClose()}>
      <DialogContent>
        {step === "info" && (
          <>
            <DecorativeIcon icon={<FlaskConical />} tone="highlight" size="lg" />
            <DialogTitle>Vous êtes en mode test</DialogTitle>
            <DialogDescription>Vos factures sont fictives : elles ne sont pas envoyées à vos clients et n’ont aucune valeur légale.</DialogDescription>
            <DialogFooter>
              <Button variant="secondary" onClick={onClose}>
                Fermer
              </Button>
              <Button onClick={() => setStep(missing.length ? "profile" : "confirm")}>Passer en facturation réelle</Button>
            </DialogFooter>
          </>
        )}
        {step === "confirm" && (
          <>
            <DialogTitle>Passer en facturation réelle ?</DialogTitle>
            <DialogDescription>Ce choix est définitif : vous ne pourrez pas revenir au mode test.</DialogDescription>
            <DialogBody>
              <div className="grid grid-cols-2 gap-3 text-body-sm">
                <div className="flex flex-col gap-1.5 rounded-2xl bg-success-soft p-4 text-success-soft-foreground">
                  <p className="text-label-md">Ce qui est conservé</p>
                  <p>Vos clients</p>
                  <p>Vos articles et prestations</p>
                </div>
                <div className="flex flex-col gap-1.5 rounded-2xl bg-warning-soft p-4 text-warning-soft-foreground">
                  <p className="text-label-md">Ce qui change</p>
                  <p>Les factures test sont supprimées</p>
                  <p>La numérotation est à définir</p>
                </div>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button variant="secondary" onClick={onClose}>
                Fermer
              </Button>
              <Button onClick={() => setStep("numbering")}>Oui, passer en facturation réelle</Button>
            </DialogFooter>
          </>
        )}
        {step === "done" && (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <DecorativeIcon icon={<Check />} tone="primary" size="lg" />
            <DialogTitle>Bravo, vous êtes passé à la facturation réelle !</DialogTitle>
            <DialogDescription>Votre prochaine facture sera envoyée à votre client, avec une valeur légale.</DialogDescription>
            <Button onClick={onClose}>Continuer</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
