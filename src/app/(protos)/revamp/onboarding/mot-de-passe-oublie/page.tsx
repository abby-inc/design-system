"use client";

import { useState, type FormEvent } from "react";
import { AuthForm } from "@/components/ui/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { emailValide } from "../_lib/mocks";
import { useParcours } from "../_lib/parcours";

// Specs 2.2 · Mot de passe oublié (Figma 218:40987).
export default function MotDePasseOublie() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreur, setErreur] = useState(false);

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailValide(parcours.email)) return setErreur(true);
    aller("email-envoye");
  }

  return (
    <Ecran auth>
      <PageHeader
        title="Mot de passe oublié ?"
        subtitle="Indiquez votre adresse e-mail, nous vous envoyons un lien pour en choisir un nouveau."
      />
      <AuthForm
        noValidate
        onSubmit={envoyer}
        submit={<Button type="submit">Envoyer le lien</Button>}
        redirect={
          <>
            Vous vous en souvenez ?
            <Button variant="link" onClick={() => aller("connexion")}>
              Se connecter
            </Button>
          </>
        }
      >
        <Field label="Adresse e-mail" required error={erreur ? "Cette adresse e-mail n’est pas valide" : undefined}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="Saisissez votre adresse e-mail"
            value={parcours.email}
            onChange={(event) => {
              modifier({ email: event.target.value });
              setErreur(false);
            }}
          />
        </Field>
      </AuthForm>
    </Ecran>
  );
}
