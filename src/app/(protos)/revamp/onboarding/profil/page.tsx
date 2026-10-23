"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { InputPhone } from "@/components/ui/input-phone";
import { Collage } from "@/components/ui/collage";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { useParcours } from "../_lib/parcours";

const OBLIGATOIRE = "Ce champ est obligatoire";

// Specs 3.3 · Faisons connaissance.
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
    if (!suivantes.nom && !suivantes.prenom) aller("situation");
  }

  return (
    <Ecran titre="Faisons connaissance" sousTitre="Des informations pour personnaliser votre expérience."
      illustration={<Collage name="profil" fill />}
      // Après Google, pas de code envoyé : Précédent revient à l'inscription (M1).
      retour={parcours.fournisseur ? "inscription" : "verification"}
      actions={
        <Button type="submit" form="profil">
          Continuer
        </Button>
      }
    >
      {/* Prénom puis nom (retour de Romain, 23/10, D27). */}
      <Form id="profil" noValidate onSubmit={envoyer}>
        <Field label="Prénom" required error={erreurs.prenom}>
          <Input
            autoComplete="given-name"
            placeholder="Votre prénom"
            value={parcours.prenom}
            onChange={(event) => {
              modifier({ prenom: event.target.value });
              if (erreurs.prenom) setErreurs({ ...erreurs, prenom: undefined });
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
              if (erreurs.nom) setErreurs({ ...erreurs, nom: undefined });
            }}
          />
        </Field>
        <Field label="Numéro de téléphone">
          <InputPhone
            placeholder="06 01 02 03 04"
            value={parcours.telephone}
            country={parcours.pays}
            onCountryChange={(pays) => modifier({ pays })}
            onValueChange={(valeur) => modifier({ telephone: valeur.number })}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
