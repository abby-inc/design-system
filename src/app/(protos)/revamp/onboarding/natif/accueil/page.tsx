"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SocialButton } from "@/components/ui/social-button";
import { Ecran } from "../../_components/ecran";
import { useAller } from "../../_lib/aller";
import { creerCompte, emailValide } from "../../_lib/mocks";
import { useParcours } from "../../_lib/parcours";

// App · Créer un compte, façon Revolut (choix de Romain, 22/10) : il remplace l'Accueil illustré et l'écran e-mail
// séparé. Retour vers la découverte (retourApp), titre à gauche, l'adresse e-mail avec « Continuer », « ou », Google
// et Apple, puis le lien de connexion. Pas de notes des stores (retour de Romain, 22/10). Sous-titre validé par
// Romain (D23). Erreurs de l'e-mail : celles de l'inscription web (specs 3.1).
export default function Accueil() {
  const aller = useAller();
  const { parcours, modifier } = useParcours();
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  // Google et Apple fournissent une adresse déjà vérifiée : ni mot de passe, ni code (M1).
  function avecFournisseur(email: string) {
    modifier({ email, fournisseur: true });
    aller("natif/profil");
  }

  async function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailValide(parcours.email)) return setErreur("Cette adresse e-mail n’est pas valide");
    setEnvoi(true);
    const reponse = await creerCompte(parcours.email);
    setEnvoi(false);
    if (reponse === "existe") return setErreur("Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez-en une autre");
    modifier({ fournisseur: false });
    aller("natif/mot-de-passe");
  }

  return (
    <Ecran
      titre="Créez votre compte Abby"
      sousTitre="Commencez avec votre adresse e-mail, ou en un clic avec Google ou Apple."
    >

      <Form noValidate onSubmit={envoyer}>
        <Field label="Adresse e-mail" required error={erreur}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="Saisissez votre adresse e-mail"
            value={parcours.email}
            onChange={(event) => {
              modifier({ email: event.target.value });
              setErreur(undefined);
            }}
          />
        </Field>
        <Button size="lg" type="submit" loading={envoi}>
          Continuer
        </Button>
      </Form>

      <Separator label="ou" spacing="spacious" />

      <div className="flex flex-col gap-3">
        <SocialButton size="lg" provider="Google Colors" onClick={() => avecFournisseur("camille.martin@gmail.com")} />
        <SocialButton size="lg" provider="Apple" onClick={() => avecFournisseur("camille.martin@icloud.com")} />
      </div>

      {/* Mention des specs 3.1, comme l'inscription web : créer le compte vaut acceptation des CGU (lien M10). */}
      <p className="text-center text-body-xs text-balance text-muted-foreground">
        En vous inscrivant vous acceptez les{" "}
        <a href="#" className="whitespace-nowrap underline underline-offset-2 hover:text-foreground">
          conditions générales d’utilisation
        </a>
        .
      </p>

      {/* Même forme que « Pas encore de compte ? Créer un compte » de la connexion (référence, retour du 22/10). */}
      <p className="flex flex-wrap items-center justify-center gap-x-1 text-body-sm text-muted-foreground">
        Déjà un compte ?
        <Button
          variant="link"
          onClick={() => {
            modifier({ origineConnexion: "accueil" });
            aller("natif/connexion");
          }}
        >
          Se connecter
        </Button>
      </p>
    </Ecran>
  );
}
