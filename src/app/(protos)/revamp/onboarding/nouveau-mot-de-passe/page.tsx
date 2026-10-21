"use client";

import { useState, type FormEvent } from "react";
import { AuthForm } from "@/components/ui/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";

// Specs 2.4 · Nouveau mot de passe (Figma 253:151869), atteint depuis le lien reçu par e-mail. Messages d'erreur non
// définis (M3) : seule l'aide « 8 caractères minimum » passe en erreur. Succès : retour à la connexion.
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
    aller("connexion");
  }

  return (
    <Ecran auth>
      <PageHeader title="Choisissez un nouveau mot de passe" subtitle="Il remplacera l’ancien sur tous vos appareils." />
      <AuthForm noValidate onSubmit={envoyer} submit={<Button type="submit">Enregistrer</Button>}>
        <Field label="Nouveau mot de passe" required hint="8 caractères minimum" error={erreur ? "8 caractères minimum" : undefined}>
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
      </AuthForm>
    </Ecran>
  );
}
