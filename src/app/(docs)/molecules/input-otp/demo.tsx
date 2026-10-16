"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { InputOtp } from "@/components/ui/input-otp";

/** Démo : le code est vérifié dès le 6ᵉ chiffre. 123456 est accepté, tout autre code est refusé. */
export function InputOtpDemo() {
  const [state, setState] = useState<"idle" | "ok" | "error">("idle");
  return (
    <Field
      label="Code de vérification"
      hint={state === "ok" ? "Code accepté, votre numéro est vérifié" : "Entrez le code envoyé par SMS au 06 •• •• •• 78 (essayez 123456)"}
      error={state === "error" ? "Code incorrect, vérifiez le SMS reçu" : undefined}
    >
      <InputOtp
        onValueChange={() => setState("idle")}
        onComplete={(code) => setState(code === "123456" ? "ok" : "error")}
      />
    </Field>
  );
}
