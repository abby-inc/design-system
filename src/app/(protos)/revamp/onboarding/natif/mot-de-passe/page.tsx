"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { ChampMotDePasse } from "../../_components/champ-mot-de-passe";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { useParcours } from "../../_lib/parcours";

// App · Mot de passe (Figma 158:4164) : le mot de passe seul, 8 caractères minimum (l'aide devient l'erreur).
export default function MotDePasse() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreur, setErreur] = useState(false);

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (parcours.motDePasse.length < 8) return setErreur(true);
    aller("verification");
  }

  return (
    <Ecran
      actionsApp={
        <Button size="lg" type="submit" form="mot-de-passe">
          Continuer
        </Button>
      }
    >
      <PageHeader title="Choisissez un mot de passe" subtitle="Vous pourrez le modifier à tout moment dans vos paramètres." />
      <Form id="mot-de-passe" noValidate onSubmit={envoyer}>
        <Field
          label="Mot de passe"
          required
          hint="8 caractères minimum"
          error={erreur ? "8 caractères minimum" : undefined}
        >
          <ChampMotDePasse
            autoComplete="new-password"
            autoFocus
            placeholder="Entrez votre mot de passe"
            value={parcours.motDePasse}
            onChange={(event) => {
              modifier({ motDePasse: event.target.value });
              setErreur(false);
            }}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
