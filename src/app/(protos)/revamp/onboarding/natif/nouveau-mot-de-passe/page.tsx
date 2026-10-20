"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { ChampMotDePasse } from "../../_components/champ-mot-de-passe";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";

// App · Nouveau mot de passe (specs 2.4, Figma 253:152221), atteint depuis le lien reçu par e-mail. Messages
// d'erreur non définis (M3) : seule l'aide « 8 caractères minimum » passe en erreur.
export default function NouveauMotDePasse() {
  const aller = useAller();
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState(false);

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (motDePasse.length < 8) return setErreur(true);
    aller("natif/connexion");
  }

  return (
    <Ecran
      actionsApp={
        <Button size="lg" type="submit" form="nouveau">
          Enregistrer
        </Button>
      }
    >
      <PageHeader title="Choisissez un nouveau mot de passe" subtitle="Il remplacera l’ancien sur tous vos appareils." />
      <Form id="nouveau" noValidate onSubmit={envoyer}>
        <Field
          label="Nouveau mot de passe"
          required
          hint="8 caractères minimum"
          error={erreur ? "8 caractères minimum" : undefined}
        >
          <ChampMotDePasse
            autoComplete="new-password"
            placeholder="Entrez votre nouveau mot de passe"
            value={motDePasse}
            onChange={(event) => {
              setMotDePasse(event.target.value);
              setErreur(false);
            }}
          />
        </Field>
        <Field label="Confirmez le nouveau mot de passe" required>
          <ChampMotDePasse
            autoComplete="new-password"
            placeholder="Saisissez-le à nouveau"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
