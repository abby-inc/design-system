"use client";

import { useState } from "react";
import { PhoneFrame } from "@/components/docs/phone-frame";
import { Field } from "@/components/ui/field";
import { InputPhone, type PhoneValue } from "@/components/ui/input-phone";

/** Démo : affiche le numéro tel qu'il sera envoyé, au format international. */
export function InputPhoneDemo() {
  const [value, setValue] = useState<PhoneValue>({ country: "FR", number: "", e164: "" });
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field label="Numéro de téléphone" hint="Pour vous envoyer le code de vérification par SMS">
        <InputPhone placeholder="06 12 34 56 78" onValueChange={setValue} />
      </Field>
      <p className="text-body-sm text-muted-foreground">
        Envoyé : <span className="text-foreground">{value.e164 || "rien pour l'instant"}</span>
      </p>
    </div>
  );
}

const FORMATS: [string, string, string][] = [
  ["BE", "0470123456", "Belgique"],
  ["CH", "0791234567", "Suisse"],
  ["DE", "015123456789", "Allemagne"],
  ["GB", "07700900123", "Royaume-Uni"],
];

/** Format national de quelques pays, rempli. */
export function InputPhoneFormatsDemo() {
  return (
    <div className="grid w-full items-start gap-6 sm:grid-cols-2">
      {FORMATS.map(([country, number, name]) => (
        <Field key={country} label={`Numéro de téléphone (${name})`}>
          <InputPhone defaultCountry={country} defaultValue={number} />
        </Field>
      ))}
    </div>
  );
}

/** Mobile : la liste des indicatifs (19 pays) en Modal Stack, imposée (presentation) dans un écran de téléphone. */
export function InputPhonePhoneDemo() {
  return (
    <PhoneFrame title="Vos coordonnées" subtitle="Étape 3 sur 4">
      {(screen) => (
        <Field label="Numéro de téléphone" hint="Pour vous envoyer le code de vérification par SMS">
          <InputPhone presentation="stack" container={screen} placeholder="06 12 34 56 78" />
        </Field>
      )}
    </PhoneFrame>
  );
}
