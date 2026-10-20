"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { creerCompte, emailValide } from "../../_lib/mocks";
import { useParcours } from "../../_lib/parcours";

// App · Adresse e-mail (Figma 158:3913) : l'e-mail seul. Mêmes erreurs que l'inscription web (specs 3.1).
export default function Email() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailValide(parcours.email)) return setErreur("Cette adresse e-mail n’est pas valide");
    setEnvoi(true);
    const reponse = await creerCompte(parcours.email);
    setEnvoi(false);
    if (reponse === "existe") return setErreur("Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez-en une autre");
    aller("natif/mot-de-passe");
  }

  return (
    <Ecran
      actionsApp={
        <Button size="lg" type="submit" form="email" loading={envoi}>
          Continuer
        </Button>
      }
    >
      <PageHeader title="Entrez votre adresse e-mail" subtitle="Pour commencer à simplifier votre administratif." />
      <Form id="email" noValidate onSubmit={envoyer}>
        <Field label="Adresse e-mail" required error={erreur}>
          <Input
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="Saisissez votre adresse e-mail"
            value={parcours.email}
            onChange={(event) => {
              modifier({ email: event.target.value });
              setErreur(undefined);
            }}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
