"use client";

import type { ReactNode } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { normalizeIban } from "../../../_backend/banking";

/*
 * Champs Nom + IBAN, communs à l'étape « À qui envoyez-vous de l'argent ? » (formulaire) et au tunnel
 * « Créer un bénéficiaire ». Messages de validation de D-11854, contrôlés ici avant tout appel (le backend refait
 * les mêmes contrôles).
 */

export type BeneficiaryErrors = { name?: string; iban?: string };

const NAME_RE = /^[\p{L}\p{N} '’,.-]+$/u;
const IBAN_RE = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/;
export const IBAN_ERROR = "L'IBAN n'est pas valide. Vérifiez qu'il ne manque aucun caractère, inversé ou mal saisi.";

export function validateBeneficiary(name: string, iban: string): BeneficiaryErrors {
  const errors: BeneficiaryErrors = {};
  const n = name.trim();
  if (!n) errors.name = "Ce champ est requis";
  else if (n.length > 70 || !NAME_RE.test(n)) errors.name = "Ce nom n'est pas valide";
  if (!IBAN_RE.test(normalizeIban(iban))) errors.iban = IBAN_ERROR;
  return errors;
}

/** Erreurs par champ renvoyées par l'API (422 validation : { name, iban }). */
export function fieldErrors(data?: Record<string, unknown>): BeneficiaryErrors {
  return {
    name: typeof data?.name === "string" ? data.name : undefined,
    iban: typeof data?.iban === "string" ? data.iban : undefined,
  };
}

export function BeneficiaryFields({
  name,
  iban,
  errors,
  onName,
  onIban,
  disabled,
  nameNotice,
}: {
  name: string;
  iban: string;
  errors: BeneficiaryErrors;
  onName: (v: string) => void;
  onIban: (v: string) => void;
  disabled?: boolean;
  /** Bannière sous le champ Nom (Verification of Payee). */
  nameNotice?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Field label="Nom du bénéficiaire" required error={errors.name}>
          <Input value={name} onChange={(e) => onName(e.target.value)} autoComplete="off" disabled={disabled} />
        </Field>
        {nameNotice}
      </div>
      <Field label="IBAN" required error={errors.iban}>
        <Input
          value={iban}
          onChange={(e) => onIban(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="uppercase"
          disabled={disabled}
        />
      </Field>
    </div>
  );
}
