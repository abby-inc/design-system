"use client";

import { type FormEvent } from "react";
import { AuthForm } from "@/components/ui/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { SocialButton } from "@/components/ui/social-button";
import { ChampMotDePasse } from "../_components/champ-mot-de-passe";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { useParcours } from "../_lib/parcours";

// Specs 2.1 · Se connecter (Figma 218:40807 : gabarit Auth sans illustration). Identifiants incorrects : message non
// défini (M2), la connexion réussit toujours et mène à l'arrivée dans l'app.
export default function Connexion() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    aller("app");
  }

  return (
    <Ecran auth>
      <PageHeader align="center" title="Content de vous revoir" subtitle="Connectez-vous pour retrouver votre activité." />
      <AuthForm
        noValidate
        onSubmit={envoyer}
        social={<SocialButton provider="Google Colors" onClick={() => aller("app")} />}
        inlineLink={
          <Button variant="link" size="sm" onClick={() => aller("mot-de-passe-oublie")}>
            Mot de passe oublié ?
          </Button>
        }
        submit={<Button type="submit">Se connecter</Button>}
        redirect={
          <>
            Pas encore de compte ?
            <Button variant="link" onClick={() => aller("inscription")}>
              Créer un compte
            </Button>
          </>
        }
      >
        <Field label="Adresse e-mail" required>
          <Input
            type="email"
            autoComplete="email"
            placeholder="Saisissez votre adresse e-mail"
            value={parcours.email}
            onChange={(event) => modifier({ email: event.target.value })}
          />
        </Field>
        <Field label="Mot de passe" required>
          <ChampMotDePasse autoComplete="current-password" placeholder="Entrez votre mot de passe" />
        </Field>
      </AuthForm>
    </Ecran>
  );
}
