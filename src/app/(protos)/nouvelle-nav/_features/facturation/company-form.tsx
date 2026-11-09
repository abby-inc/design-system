"use client";

import { useState } from "react";
import { Building2, Check, Search } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { missingForRealBilling } from "../../_data/selectors";
import { actions, useDb } from "../../_data/store";
import type { BillingSettings, Company, LegalForm, NumberedType } from "../../_data/types";
import { Chips } from "../../_ui/chips";
import { THEME_COLOR } from "./invoice-preview";

/** Résultats de la recherche de son entreprise (INPI + Pappers consolidés côté API, D-3872), simulés. */
const OWN_COMPANIES: (Partial<Company> & { name: string; activityLabel: string })[] = [
  { name: "Camille Martin EI", legalForm: "EI", siret: "912 345 678 00017", address: "12 rue de l’Exemple, 69001 Lyon", naf: "62.01Z", activityLabel: "Programmation informatique" },
  { name: "Studio Martin SASU", legalForm: "SASU", siret: "923 456 789 00011", address: "5 quai des Célestins, 69002 Lyon", naf: "73.11Z", capital: "1 000 €", rcs: "RCS Lyon 923 456 789", activityLabel: "Agences de publicité" },
];

const FORMS: LegalForm[] = ["EI", "EURL", "SASU", "SAS", "SARL", "Association"];
const SOCIETY: LegalForm[] = ["EURL", "SASU", "SAS", "SARL"];

/**
 * Profil de l'entreprise (D-2423, D-2440) : trois parcours.
 * A. Rechercher son entreprise (cas nominal) : tout est prérempli, « Vérifier les informations » ouvre le formulaire.
 * B. Saisie manuelle : rien d'obligatoire pour enregistrer ; les champs suivent la forme juridique et la TVA.
 * C. En cours d'immatriculation : sans SIRET ni registre, avec un rappel pour le Kbis.
 */
export function CompanyForm({ onDone, submitLabel = "Enregistrer", highlight }: { onDone: () => void; submitLabel?: string; highlight?: string[] }) {
  const db = useDb();
  const c = db.company;
  const [path, setPath] = useState<"search" | "form">(c?.siret || c?.address ? "form" : "search");
  const [query, setQuery] = useState("");
  const [f, setF] = useState<Company>(
    c ?? { name: "", legalForm: "EI", status: "registered", vatRegime: "franchise" },
  );
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Company>(k: K, v: Company[K]) => setF((x) => ({ ...x, [k]: v }));
  const results = query.trim().length >= 2 ? OWN_COMPANIES.filter((x) => `${x.name} ${x.siret}`.toLowerCase().includes(query.trim().toLowerCase())) : [];
  const society = SOCIETY.includes(f.legalForm);
  const missing = missingForRealBilling(f);
  const flag = (label: string) => highlight?.some((h) => h.startsWith(label)) && missing.some((m) => m.startsWith(label));

  const save = async () => {
    setBusy(true);
    const ok = await actions.updateCompany(f);
    setBusy(false);
    if (ok) onDone();
  };

  if (path === "search") {
    return (
      <div className="flex flex-col gap-4">
        <Field label="Rechercher votre entreprise" hint="Raison sociale, SIRET, nom : Abby préremplit toutes vos informations.">
          <Input autoFocus iconLeft={<Search />} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Raison sociale, SIRET, nom…" />
        </Field>
        {results.map((r) => (
          <button
            key={r.siret}
            type="button"
            onClick={() => {
              setF((x) => ({ ...x, ...r, status: "registered" }));
              setPath("form");
            }}
            className="flex items-start gap-3 rounded-2xl px-4 py-3 text-left outline-none inset-ring inset-ring-border transition-colors duration-fast hover:bg-card-hover focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <Building2 aria-hidden className="mt-0.5 icon-sm text-muted-foreground" />
            <span className="flex flex-col">
              <span className="flex items-center gap-2 text-label-md text-foreground">
                {r.name}
                <Badge variant="soft" size="sm">
                  {r.legalForm}
                </Badge>
              </span>
              <span className="text-body-xs text-muted-foreground">
                {r.address} · {r.activityLabel} · SIRET {r.siret}
              </span>
            </span>
          </button>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setPath("form")}>
            Renseigner manuellement
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              set("status", "pending");
              setPath("form");
            }}
          >
            Je suis en cours d’immatriculation
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {f.status === "pending" && (
        <Alert
          tone="info"
          title="Entreprise en cours d’immatriculation"
          description="Vous pouvez facturer en mode test dès maintenant. Dès réception de votre Kbis, ajoutez votre SIRET pour passer en facturation réelle."
        />
      )}
      <div className="grid grid-cols-[1fr_9rem] gap-4">
        <Field label={f.legalForm === "EI" ? "Nom ou nom commercial" : "Raison sociale"} error={flag("Raison") ? "Obligatoire en facturation réelle" : undefined}>
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Forme juridique">
          <Select value={f.legalForm} onValueChange={(v) => set("legalForm", v as LegalForm)}>
            {FORMS.map((x) => (
              <SelectItem key={x} value={x}>
                {x}
              </SelectItem>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Adresse" error={flag("Adresse") ? "Obligatoire en facturation réelle" : undefined}>
        <Input value={f.address ?? ""} onChange={(e) => set("address", e.target.value)} placeholder="Numéro, rue, code postal, ville" />
      </Field>
      {f.status === "registered" && (
        <div className="grid grid-cols-2 gap-4">
          <Field label="SIRET" error={flag("SIRET") ? "Obligatoire en facturation réelle" : undefined}>
            <Input value={f.siret ?? ""} onChange={(e) => set("siret", e.target.value)} />
          </Field>
          <Field label={f.legalForm === "Association" ? "RNA" : "Registre (RCS, RM…)"} hint="Facultatif pour une entreprise individuelle">
            <Input value={f.rcs ?? ""} onChange={(e) => set("rcs", e.target.value)} />
          </Field>
        </div>
      )}
      {society && (
        <Field label="Capital social" error={flag("Capital") ? "Obligatoire pour une société" : undefined}>
          <Input value={f.capital ?? ""} onChange={(e) => set("capital", e.target.value)} placeholder="1 000 €" />
        </Field>
      )}
      <div className="flex flex-col gap-2">
        <p className="text-label-md text-foreground">TVA</p>
        <Chips
          legend="Régime de TVA"
          options={[
            { value: "franchise", label: "Franchise (pas de TVA)" },
            { value: "reel", label: "Je facture la TVA" },
          ]}
          value={f.vatRegime}
          onChange={(v) => set("vatRegime", v as Company["vatRegime"])}
        />
      </div>
      {f.vatRegime === "reel" && (
        <Field label="Numéro de TVA intracommunautaire" error={flag("Numéro de TVA") ? "Obligatoire si vous facturez la TVA" : undefined}>
          <Input value={f.vatNumber ?? ""} onChange={(e) => set("vatNumber", e.target.value)} placeholder="FR 00 000000000" />
        </Field>
      )}
      <label className="flex items-center gap-3 text-body-sm text-foreground">
        <input type="checkbox" className="size-4 accent-primary" checked={!!f.sap} onChange={(e) => set("sap", e.target.checked)} />
        J’ai l’agrément ou la déclaration « services à la personne » (crédit d’impôt pour mes clients)
      </label>
      <div className="grid grid-cols-2 gap-4">
        <Field label="E-mail de facturation">
          <Input type="email" value={f.email ?? ""} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Téléphone">
          <Input value={f.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
        </Field>
      </div>
      <div className="flex items-center gap-3">
        <Button loading={busy} onClick={save}>
          {submitLabel}
        </Button>
        {missing.length === 0 ? (
          <span className="flex items-center gap-1.5 text-body-sm text-success-soft-foreground">
            <Check aria-hidden className="icon-sm" /> Profil complet pour la facturation réelle
          </span>
        ) : (
          <span className="text-body-sm text-muted-foreground">Vous pourrez compléter plus tard. Manque pour la facturation réelle : {missing.join(", ")}.</span>
        )}
      </div>
    </div>
  );
}

const COLORS = Object.keys(THEME_COLOR) as BillingSettings["theme"]["color"][];
const COLOR_LABEL: Record<BillingSettings["theme"]["color"], string> = { marine: "Marine", cyan: "Cyan", vert: "Vert", orange: "Orange", rouge: "Rouge", noir: "Noir" };

/** Apparence des documents : logo, couleur d'accent, mise en page (D-2291, P-D-93). */
export function AppearanceFields({ value, onChange }: { value: BillingSettings["theme"]; onChange: (t: BillingSettings["theme"]) => void }) {
  const db = useDb();
  const paid = db.plan.tier !== "free";
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-label-md text-foreground">Logo</p>
        <Button variant="outline" size="sm" className="self-start" onClick={() => onChange({ ...value, logo: !value.logo })}>
          {value.logo ? "Retirer le logo" : "Ajouter mon logo"}
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-label-md text-foreground">Couleur</p>
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={COLOR_LABEL[c]}
              aria-pressed={value.color === c}
              onClick={() => onChange({ ...value, color: c })}
              className={cn(
                "size-9 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                value.color === c && "ring-2 ring-foreground ring-offset-2 ring-offset-background",
              )}
              style={{ background: THEME_COLOR[c] }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-label-md text-foreground">Mise en page</p>
        <Chips
          legend="Mise en page"
          options={[
            { value: "classique", label: "Classique" },
            { value: "moderne", label: "Moderne" },
            { value: "compact", label: "Compacte" },
          ]}
          value={value.style}
          onChange={(v) => onChange({ ...value, style: v as BillingSettings["theme"]["style"] })}
        />
      </div>
      <label className="flex items-center gap-3 text-body-sm text-foreground">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          disabled={!paid}
          checked={value.hideWatermark}
          onChange={(e) => onChange({ ...value, hideWatermark: e.target.checked })}
        />
        Retirer la mention « Généré avec Abby »
        {!paid && (
          <Badge variant="soft" tone="highlight" size="sm">
            Dès Start
          </Badge>
        )}
      </label>
    </div>
  );
}

const TYPE_LABEL: Record<NumberedType, string> = { invoice: "Factures et acomptes", quote: "Devis", credit: "Avoirs" };

/** Numérotation : préfixe et numéro de départ par type, remise à zéro chaque année. Un exemple suit la saisie. */
export function NumberingFields({ value, onChange }: { value: BillingSettings["numbering"]; onChange: (n: BillingSettings["numbering"]) => void }) {
  const year = new Date().getFullYear();
  return (
    <div className="flex flex-col gap-4">
      {(Object.keys(TYPE_LABEL) as NumberedType[]).map((t) => {
        const n = value[t];
        return (
          <div key={t} className="grid grid-cols-[10rem_7rem_8rem_1fr] items-end gap-3">
            <p className="pb-2.5 text-label-md text-foreground">{TYPE_LABEL[t]}</p>
            <Field label="Préfixe">
              <Input value={n.prefix} onChange={(e) => onChange({ ...value, [t]: { ...n, prefix: e.target.value.toUpperCase().slice(0, 6) } })} />
            </Field>
            <Field label="Prochain numéro">
              <Input inputMode="numeric" value={String(n.next)} onChange={(e) => onChange({ ...value, [t]: { ...n, next: Math.max(1, Number(e.target.value) || 1) } })} />
            </Field>
            <p className="pb-2.5 text-body-sm text-muted-foreground">
              Exemple : {n.prefix}-{year}-{String(n.next).padStart(3, "0")}
            </p>
          </div>
        );
      })}
      <p className="text-body-xs text-muted-foreground">
        La numérotation repart de 1 chaque 1er janvier. Si vous facturiez avant Abby, indiquez le numéro qui suit votre dernière facture : la suite
        doit rester continue.
      </p>
    </div>
  );
}
