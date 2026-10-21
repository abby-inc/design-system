"use client";

import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SocialButton } from "@/components/ui/social-button";
import { SocialIcon } from "@/components/ui/social-icon";
import { AuthTemplate } from "@/components/ui/templates/auth-template";
import { useAller } from "../../_lib/aller";
import { useParcours } from "../../_lib/parcours";
import "../../_components/mouvement.css";

// App · Accueil (Figma 154:6561), template Auth du DS en version app : panneau d'illustration sur la moitié de
// l'écran (illustrationSize half, écran sans champ), retour vers la découverte, titre centré, puis Google, Apple,
// e-mail et connexion. Notes Google et Trustpilot non cliquables (on ne renvoie pas hors de l'onboarding), alignées
// sur l'illustration web (Google 4,9, Trustpilot 4,5), à confirmer avant partage (M12). Textes de la maquette.
export default function Accueil() {
  const aller = useAller();
  const { modifier } = useParcours();

  // Google et Apple fournissent une adresse déjà vérifiée : ni e-mail, ni mot de passe, ni code (M1).
  function avecFournisseur(email: string) {
    modifier({ email, fournisseur: true });
    aller("natif/profil");
  }

  return (
    <AuthTemplate
      platform="app"
      illustrationSize="half"
      onBack={() => aller("natif/decouverte")}
      title="Créez votre compte Abby"
      subtitle="Gérez votre compta et vos factures en 10 minutes par mois."
      className="ob-monte"
      illustration={
        <ul aria-label="Notes des utilisateurs" className="flex gap-3">
          <li>
            <Badge variant="outline" iconLeft={<SocialIcon name="Google Colors" size={16} alt="" />}>
              <span className="sr-only">Google, </span>4,9<span aria-hidden>/5</span>
              <span className="sr-only"> sur 5</span>
            </Badge>
          </li>
          <li>
            <Badge variant="outline" iconLeft={<Star aria-hidden className="fill-success text-success" />}>
              <span className="sr-only">Trustpilot, </span>4,5<span aria-hidden>/5</span>
              <span className="sr-only"> sur 5</span>
            </Badge>
          </li>
        </ul>
      }
    >
      <div className="mt-auto flex flex-col gap-3">
        <SocialButton size="lg" provider="Google Colors" onClick={() => avecFournisseur("camille.martin@gmail.com")} />
        <SocialButton size="lg" provider="Apple" onClick={() => avecFournisseur("camille.martin@icloud.com")} />
        <Button
          size="lg"
          onClick={() => {
            modifier({ fournisseur: false });
            aller("natif/email");
          }}
        >
          Continuer avec l’adresse e-mail
        </Button>
        <Button variant="link" onClick={() => aller("natif/connexion")}>
          Déjà un compte ? Se connecter
        </Button>
      </div>
    </AuthTemplate>
  );
}
