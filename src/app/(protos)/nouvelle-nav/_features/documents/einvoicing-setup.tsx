"use client";

import { useState } from "react";
import { ArrowLeft, Check, FileCheck2, IdCard, Inbox, Send, ShieldCheck, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { actions, useDb } from "../../_data/store";
import { useIssuer } from "../facturation/invoice-preview";

type Step = "intro" | "company" | "signer" | "sign" | "directory" | "done";
const STEPS: { id: Step; label: string }[] = [
  { id: "company", label: "Entreprise" },
  { id: "signer", label: "Signataire" },
  { id: "sign", label: "Signature" },
  { id: "directory", label: "Annuaire" },
];

/**
 * Activer la facturation électronique avec Abby (plateforme agréée par l'État) : présentation de la réforme,
 * mandat en trois étapes (entreprise, signataire avec pièce d'identité, signature), puis inscription à l'annuaire.
 * Plein écran, comme les tunnels du compte pro. Reprend là où on s'est arrêté (mandat signé → annuaire).
 */
export function EInvoicingSetup({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const ISSUER = useIssuer();
  const [step, setStep] = useState<Step>(db.einvoicing.mandate === "signed" ? "directory" : "intro");
  const [signer, setSigner] = useState("Camille Martin");
  const [role, setRole] = useState("Entrepreneuse individuelle");
  const [idDoc, setIdDoc] = useState<string | null>(null);
  const [read, setRead] = useState(false);
  const [busy, setBusy] = useState(false);
  const index = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="fixed inset-0 z-overlay flex flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border px-6">
        {index > 0 && step !== "done" && (
          <IconButton variant="ghost" size="sm" icon={<ArrowLeft />} aria-label="Retour" onClick={() => setStep(STEPS[index - 1].id)} />
        )}
        <h1 className="text-heading-sm text-foreground">Facturation électronique</h1>
        {index >= 0 && (
          <ol className="ml-6 flex items-center gap-4">
            {STEPS.map((s, i) => (
              <li key={s.id} className={cn("flex items-center gap-2 text-label-sm", i <= index ? "text-foreground" : "text-muted-foreground")}>
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-label-sm",
                    i < index ? "bg-primary text-primary-foreground" : i === index ? "bg-muted text-foreground inset-ring-2 inset-ring-primary" : "bg-muted",
                  )}
                >
                  {i < index ? <Check className="icon-xs" /> : i + 1}
                </span>
                {s.label}
              </li>
            ))}
          </ol>
        )}
        <IconButton variant="ghost" size="sm" className="ml-auto" icon={<X />} aria-label="Fermer" onClick={onClose} />
      </header>

      <div className="flex flex-1 justify-center overflow-y-auto px-6 py-12">
        <div className="flex w-full max-w-xl flex-col gap-6">
          {step === "intro" && (
            <>
              <DecorativeIcon icon={<Inbox />} tone="highlight" size="lg" />
              <h2 className="text-heading-lg text-foreground">Recevez et envoyez vos factures par la facturation électronique</h2>
              <p className="text-body-md text-muted-foreground">
                Depuis septembre 2026, toutes les entreprises doivent pouvoir recevoir des factures électroniques. En septembre 2027, vous devrez aussi
                envoyer les vôtres ainsi. Abby est une plateforme agréée par l’État : elle s’en charge pour vous.
              </p>
              <ul className="flex flex-col gap-3">
                {[
                  [<Inbox key="i" />, "Vos factures fournisseurs arrivent dans Abby et se joignent toutes seules à la transaction qui les paie."],
                  [<Send key="s" />, "Vos factures partent à vos clients professionnels par la plateforme, au format légal (Factur-X)."],
                  [<ShieldCheck key="c" />, "Vous suivez chaque statut : acceptée, refusée, payée. Sans rien ressaisir."],
                ].map(([icon, text], i) => (
                  <li key={i} className="flex items-start gap-3 text-body-md text-foreground">
                    <span className="mt-0.5 text-primary [&_svg]:icon-md">{icon}</span>
                    {text}
                  </li>
                ))}
              </ul>
              <p className="text-body-sm text-muted-foreground">Trois minutes : vous signez un mandat qui autorise Abby à agir comme votre plateforme.</p>
              <Button className="self-start" onClick={() => setStep("company")}>
                Commencer
              </Button>
            </>
          )}

          {step === "company" && (
            <>
              <h2 className="text-heading-lg text-foreground">Votre entreprise</h2>
              <p className="text-body-md text-muted-foreground">Ces informations figurent sur le mandat. Elles viennent de votre profil.</p>
              <dl className="flex flex-col gap-2 rounded-2xl bg-muted p-4 text-body-sm">
                <Row label="Raison sociale">{ISSUER.name}</Row>
                <Row label="SIRET">{ISSUER.siret}</Row>
                <Row label="Adresse">{ISSUER.address}</Row>
                <Row label="N° de TVA">{ISSUER.vatNumber}</Row>
              </dl>
              <Button className="self-start" onClick={() => setStep("signer")}>
                C’est bien mon entreprise
              </Button>
            </>
          )}

          {step === "signer" && (
            <>
              <h2 className="text-heading-lg text-foreground">Qui signe le mandat ?</h2>
              <p className="text-body-md text-muted-foreground">Le représentant légal de l’entreprise. Sa pièce d’identité est vérifiée par notre prestataire.</p>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Nom et prénom">
                  <Input value={signer} onChange={(e) => setSigner(e.target.value)} />
                </Field>
                <Field label="Qualité">
                  <Input value={role} onChange={(e) => setRole(e.target.value)} />
                </Field>
              </div>
              <button
                type="button"
                onClick={() => setIdDoc("carte-identite-recto-verso.pdf")}
                className="flex items-center gap-3 rounded-2xl border border-dashed border-border px-4 py-5 text-left text-body-sm outline-none hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <IdCard aria-hidden className="icon-md text-muted-foreground" />
                {idDoc ? (
                  <span className="flex flex-col">
                    <span className="text-foreground">{idDoc}</span>
                    <span className="text-success-soft-foreground">Pièce vérifiée</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Upload aria-hidden className="icon-sm" /> Déposer la pièce d’identité (carte d’identité ou passeport, recto verso)
                  </span>
                )}
              </button>
              <Button className="self-start" disabled={!signer.trim() || !idDoc} onClick={() => setStep("sign")}>
                Continuer
              </Button>
            </>
          )}

          {step === "sign" && (
            <>
              <h2 className="text-heading-lg text-foreground">Signez le mandat</h2>
              <div className="flex flex-col gap-3 rounded-2xl p-5 text-body-sm text-foreground inset-ring inset-ring-border">
                <p className="text-label-md">Mandat de facturation électronique</p>
                <p className="text-muted-foreground">
                  {ISSUER.name} (SIRET {ISSUER.siret}), représentée par {signer}, {role.toLowerCase()}, mandate Abby, plateforme agréée, pour
                  recevoir et émettre ses factures électroniques, transmettre les données de facturation et d’e-reporting à l’administration fiscale,
                  et gérer son inscription à l’annuaire. Le mandat est révocable à tout moment depuis les paramètres.
                </p>
              </div>
              <label className="flex items-center gap-3 text-body-sm text-foreground">
                <Checkbox checked={read} onChange={(e) => setRead(e.target.checked)} />
                J’ai lu le mandat et j’autorise Abby à agir pour mon entreprise.
              </label>
              <Button
                className="self-start"
                iconLeft={<FileCheck2 />}
                loading={busy}
                disabled={!read}
                onClick={async () => {
                  setBusy(true);
                  const ok = await actions.signMandate(signer.trim());
                  setBusy(false);
                  if (ok !== null) setStep("directory");
                }}
              >
                Signer électroniquement
              </Button>
            </>
          )}

          {step === "directory" && (
            <>
              <h2 className="text-heading-lg text-foreground">Inscrivez-vous à l’annuaire</h2>
              <p className="text-body-md text-muted-foreground">
                L’annuaire indique à vos fournisseurs à quelle plateforme envoyer vos factures. Sans inscription, elles risquent de ne pas vous parvenir.
              </p>
              <dl className="flex flex-col gap-2 rounded-2xl bg-muted p-4 text-body-sm">
                <Row label="Entreprise">{ISSUER.name}</Row>
                <Row label="Plateforme">Abby</Row>
                <Row label="Adresse de réception">912345678_0001</Row>
              </dl>
              <div className="flex gap-3">
                <Button
                  loading={busy}
                  onClick={async () => {
                    setBusy(true);
                    const ok = await actions.setDirectory("register");
                    setBusy(false);
                    if (ok !== null) setStep("done");
                  }}
                >
                  M’inscrire
                </Button>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    const ok = await actions.setDirectory("postpone");
                    if (ok !== null) onClose();
                  }}
                >
                  Plus tard
                </Button>
              </div>
            </>
          )}

          {step === "done" && (
            <div className="flex flex-col items-center gap-4 pt-10 text-center">
              <DecorativeIcon icon={<Check />} tone="primary" size="lg" />
              <h2 className="text-heading-lg text-foreground">C’est activé</h2>
              <p className="text-body-md text-muted-foreground">
                Vos factures fournisseurs arriveront dans Abby. Vous les retrouverez jointes à leurs paiements, et toutes dans Documents.
              </p>
              <Button onClick={onClose}>Terminer</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{children}</dd>
    </div>
  );
}
