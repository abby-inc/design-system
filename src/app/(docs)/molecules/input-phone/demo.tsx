"use client";

import { useState } from "react";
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
