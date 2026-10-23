"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { useParcours } from "../../_lib/parcours";

const OBLIGATOIRE = "Ce champ est obligatoire";

// App · Faisons connaissance (Figma 158:4568) : prénom et nom ; le téléphone a son propre écran dans l'app.
export default function Profil() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreurs, setErreurs] = useState<{ nom?: string; prenom?: string }>({});

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const suivantes = {
      prenom: parcours.prenom.trim() ? undefined : OBLIGATOIRE,
      nom: parcours.nom.trim() ? undefined : OBLIGATOIRE,
    };
    setErreurs(suivantes);
    if (!suivantes.nom && !suivantes.prenom) aller("natif/telephone");
  }

  return (
    <Ecran titre="Faisons connaissance" sousTitre="Des informations pour personnaliser votre expérience."
      actionsApp={
        <Button size="lg" type="submit" form="profil-app">
          Continuer
        </Button>
      }
    >
      {/* Prénom puis nom (retour de Romain, 23/10, D27). */}
      <Form id="profil-app" noValidate onSubmit={envoyer}>
        <Field label="Prénom" required error={erreurs.prenom}>
          <Input
            autoComplete="given-name"
            placeholder="Votre prénom"
            value={parcours.prenom}
            onChange={(event) => {
              modifier({ prenom: event.target.value });
              setErreurs({ ...erreurs, prenom: undefined });
            }}
          />
        </Field>
        <Field label="Nom" required error={erreurs.nom}>
          <Input
            autoComplete="family-name"
            placeholder="Votre nom"
            value={parcours.nom}
            onChange={(event) => {
              modifier({ nom: event.target.value });
              setErreurs({ ...erreurs, nom: undefined });
            }}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
