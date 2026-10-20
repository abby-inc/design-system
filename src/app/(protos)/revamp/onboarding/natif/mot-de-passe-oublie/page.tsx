"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { emailValide } from "../../_lib/mocks";
import { useParcours } from "../../_lib/parcours";

// App · Mot de passe oublié (specs 2.2, Figma 218:41834).
export default function MotDePasseOublie() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreur, setErreur] = useState(false);

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailValide(parcours.email)) return setErreur(true);
    aller("natif/email-envoye");
  }

  return (
    <Ecran
      actionsApp={
        <>
          <Button size="lg" type="submit" form="oubli">
            Envoyer le lien
          </Button>
          <p className="flex flex-wrap items-center justify-center gap-x-1 text-body-sm text-muted-foreground">
            Vous vous en souvenez ?
            <Button variant="link" onClick={() => aller("natif/connexion")}>
              Se connecter
            </Button>
          </p>
        </>
      }
    >
      <PageHeader
        title="Mot de passe oublié ?"
        subtitle="Indiquez votre adresse e-mail, nous vous envoyons un lien pour en choisir un nouveau."
      />
      <Form id="oubli" noValidate onSubmit={envoyer}>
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
      </Form>
    </Ecran>
  );
}
