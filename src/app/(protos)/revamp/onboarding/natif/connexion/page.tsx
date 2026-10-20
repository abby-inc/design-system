"use client";

import { type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Separator } from "@/components/ui/separator";
import { SocialButton } from "@/components/ui/social-button";
import { ChampMotDePasse } from "../../_components/champ-mot-de-passe";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { RACINE } from "../../_lib/ecrans";
import { useParcours } from "../../_lib/parcours";

// App · Se connecter (specs 2.1, Figma 218:41717). Identifiants incorrects : message non défini (M2), la connexion
// réussit toujours et mène au récapitulatif du proto.
export default function Connexion() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const router = useRouter();

  function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`${RACINE}/app`);
  }

  return (
    <Ecran
      actionsApp={
        <>
          <Button size="lg" type="submit" form="connexion">
            Se connecter
          </Button>
          <Separator label="OU" spacing="spacious" />
          <SocialButton size="lg" provider="Google Colors" onClick={() => router.push(`${RACINE}/app`)} />
          <SocialButton size="lg" provider="Apple" onClick={() => router.push(`${RACINE}/app`)} />
          <p className="flex flex-wrap items-center justify-center gap-x-1 text-body-sm text-muted-foreground">
            Pas encore de compte ?
            <Button variant="link" onClick={() => aller("natif/accueil")}>
              Créer un compte
            </Button>
          </p>
        </>
      }
    >
      <PageHeader title="Content de vous revoir" subtitle="Connectez-vous pour retrouver votre activité." />
      <Form id="connexion" noValidate onSubmit={envoyer}>
        <Field label="Adresse e-mail" required>
          <Input
            type="email"
            autoComplete="email"
            placeholder="Saisissez votre adresse e-mail"
            value={parcours.email}
            onChange={(event) => modifier({ email: event.target.value })}
          />
        </Field>
        <div className="flex flex-col gap-2">
          <Field label="Mot de passe" required>
            <ChampMotDePasse
              autoComplete="current-password"
              placeholder="Entrez votre mot de passe"
            />
          </Field>
          <div className="flex justify-end">
            <Button variant="link" size="sm" onClick={() => aller("natif/mot-de-passe-oublie")}>
              Mot de passe oublié ?
            </Button>
          </div>
        </div>
      </Form>
    </Ecran>
  );
}
