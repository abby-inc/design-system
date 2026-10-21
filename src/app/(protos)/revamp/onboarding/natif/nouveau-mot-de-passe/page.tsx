"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";

// App · Nouveau mot de passe (specs 2.4, Figma 253:152221), atteint depuis le lien reçu par e-mail. Messages
// d'erreur non définis (M3) : seule l'aide « 8 caractères minimum » passe en erreur.
export default function NouveauMotDePasse() {
  const aller = useAller();
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState(false);
  const [differents, setDifferents] = useState(false);

  // Erreurs à la validation : 8 caractères au moins (M3), puis la confirmation identique (retour de Romain, 21/10).
  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const court = motDePasse.length < 8;
    const pasPareil = confirmation !== motDePasse;
    setErreur(court);
    setDifferents(pasPareil);
    if (court || pasPareil) return;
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
          <Input
            revealable
            autoComplete="new-password"
            placeholder="Entrez votre nouveau mot de passe"
            value={motDePasse}
            onChange={(event) => {
              setMotDePasse(event.target.value);
              setErreur(false);
            }}
          />
        </Field>
        <Field
          label="Confirmez le nouveau mot de passe"
          required
          error={differents ? "Les mots de passe ne correspondent pas" : undefined}
        >
          <Input
            revealable
            autoComplete="new-password"
            placeholder="Saisissez-le à nouveau"
            value={confirmation}
            onChange={(event) => {
              setConfirmation(event.target.value);
              setDifferents(false);
            }}
          />
        </Field>
      </Form>
    </Ecran>
  );
}
