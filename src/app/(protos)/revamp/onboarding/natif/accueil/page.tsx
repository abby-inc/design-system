"use client";

import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SocialIcon } from "@/components/ui/social-icon";
import { NatifAccueil } from "../../_components/natif";

// App · Accueil (Figma 154:6561) : point d'entrée de l'inscription, avec les notes Google et Trustpilot (non
// cliquables : on ne renvoie pas hors de l'onboarding). Textes de la maquette. Notes alignées sur l'illustration web
// (Google 4,9, Trustpilot 4,5), à confirmer avant partage (M12).
export default function Accueil() {
  return (
    <NatifAccueil
      retour
      grand
      visuel={
        <ul aria-label="Notes des utilisateurs" className="mt-auto mb-6 flex gap-3">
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
      titre="Créez votre compte Abby"
      texte="Gérez votre compta et vos factures en 10 minutes par mois."
    />
  );
}
