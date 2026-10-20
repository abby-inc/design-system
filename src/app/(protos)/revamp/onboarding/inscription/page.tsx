"use client";

import { useState, type FormEvent } from "react";
import { AuthForm } from "@/components/ui/auth-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { SocialButton } from "@/components/ui/social-button";
import { ChampMotDePasse } from "../_components/champ-mot-de-passe";
import { Ecran } from "../_components/ecran";
import { IllustrationDemarrez } from "../_illustrations/demarrez";
import { useAller } from "../_lib/aller";
import { creerCompte, emailValide } from "../_lib/mocks";
import { useParcours } from "../_lib/parcours";

// Specs 3.1 · Démarrez maintenant.
export default function Inscription() {
  const { parcours, modifier } = useParcours();
  const aller = useAller();
  const [erreurs, setErreurs] = useState<{ email?: string; motDePasse?: string }>({});
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const suivantes: typeof erreurs = {};
    if (!emailValide(parcours.email)) suivantes.email = "Cette adresse e-mail n’est pas valide";
    if (parcours.motDePasse.length < 8) suivantes.motDePasse = "8 caractères minimum";
    setErreurs(suivantes);
    if (suivantes.email || suivantes.motDePasse) return;

    setEnvoi(true);
    const reponse = await creerCompte(parcours.email);
    setEnvoi(false);
    if (reponse === "existe") {
      setErreurs({ email: "Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez-en une autre" });
      // Le focus suit l'erreur arrivée après l'envoi (Form ne la voit qu'à l'envoi).
      document.getElementById("inscription-email")?.focus();
      return;
    }
    modifier({ fournisseur: false });
    aller("verification");
  }

  return (
    <Ecran illustration={<IllustrationDemarrez />}>
      <PageHeader align="center" title="Démarrez maintenant" subtitle="Sans carte de crédit · sans engagement" />
      <AuthForm
        noValidate
        onSubmit={envoyer}
        social={
          // Google fournit une adresse déjà vérifiée : on saute e-mail, mot de passe et code (M1).
          <SocialButton
            provider="Google Colors"
            onClick={() => {
              modifier({ email: "camille.martin@gmail.com", fournisseur: true });
              aller("profil");
            }}
          />
        }
        submit={
          <Button type="submit" loading={envoi}>
            Créer un compte gratuitement
          </Button>
        }
        redirect={
          <>
            Déjà un compte ?
            <Button variant="link" onClick={() => aller("connexion")}>
              Se connecter
            </Button>
          </>
        }
        legal={
          <>
            En vous inscrivant vous acceptez les <a href="#">conditions générales d’utilisation</a>.
          </>
        }
      >
        <Field label="Adresse e-mail" required error={erreurs.email}>
          <Input
            id="inscription-email"
            type="email"
            autoComplete="email"
            placeholder="Saisissez votre adresse e-mail"
            value={parcours.email}
            onChange={(event) => {
              modifier({ email: event.target.value });
              if (erreurs.email) setErreurs({ ...erreurs, email: undefined });
            }}
          />
        </Field>
        <Field label="Mot de passe" required hint="8 caractères minimum" error={erreurs.motDePasse}>
          <ChampMotDePasse
            autoComplete="new-password"
            placeholder="Entrez votre mot de passe"
            value={parcours.motDePasse}
            onChange={(event) => {
              modifier({ motDePasse: event.target.value });
              if (erreurs.motDePasse) setErreurs({ ...erreurs, motDePasse: undefined });
            }}
          />
        </Field>
      </AuthForm>
    </Ecran>
  );
}
