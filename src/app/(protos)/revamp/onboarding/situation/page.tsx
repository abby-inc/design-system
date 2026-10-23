"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { BadgeCheck, ChevronRight, CircleOff, Pickaxe } from "lucide-react";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { cn } from "@/lib/utils";
import { Collage } from "@/components/ui/collage";
import { Ecran } from "../_components/ecran";
import { PlusTard } from "../_components/plus-tard";
import { useAller } from "../_lib/aller";
import { useParcours, type Situation as Choix } from "../_lib/parcours";

const CHOIX: { id: Choix; titre: string; description: string; icone: ReactNode }[] = [
  {
    id: "creee",
    titre: "Mon entreprise est déjà créée",
    description: "Vous avez votre SIRET, on récupère vos infos automatiquement",
    icone: <BadgeCheck />,
  },
  {
    id: "immatriculation",
    titre: "Je suis en cours d’immatriculation",
    description: "Votre dossier est lancé, vous attendez votre SIRET",
    icone: <Pickaxe />,
  },
  {
    id: "pas-encore",
    titre: "Je n’ai pas encore d’entreprise",
    description: "Nous vous accompagnons pour la créer",
    icone: <CircleOff />,
  },
];

// Specs 3.4 · Où en êtes-vous ? Un clic sur un choix fait avancer, sans bouton de validation.
// Figma : lignes Item Outline, icône sur pastille Highlight ; la ligne choisie garde sa bordure primary
// pendant la confirmation « Vous compléterez plus tard ».
export default function Situation() {
  const { modifier } = useParcours();
  const aller = useAller();
  const [plusTard, setPlusTard] = useState(false);

  function choisir(id: Choix) {
    modifier({ situation: id, entreprise: undefined });
    if (id === "creee") aller("recherche");
    else if (id === "immatriculation") setPlusTard(true);
    else aller("formules");
  }

  return (
    <Ecran titre="Où en êtes-vous ?" sousTitre="Nous adaptons votre parcours à votre situation."
      illustration={<Collage name="situation" fill />}
      // Web : Précédent vers « Faisons connaissance » ; app : le retour est en haut de l'écran.
      retour="profil"
    >
      <ItemGroup asChild>
        <ul className="gap-6">
          {CHOIX.map((choix, i) => (
            <li key={choix.id} className="ob-monte" style={{ "--ob-i": i + 1 } as CSSProperties}>
              <Item
                asChild
                variant="outline"
                // Lignes de navigation : icône et flèche centrées sur le texte (choix C du 23/10).
                align="center"
                className={cn(plusTard && choix.id === "immatriculation" && "inset-ring-primary")}
              >
                <button type="button" onClick={() => choisir(choix.id)}>
                  <ItemMedia>
                    <DecorativeIcon icon={choix.icone} tone="highlight" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{choix.titre}</ItemTitle>
                    <ItemDescription>{choix.description}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ChevronRight aria-hidden className="text-foreground" />
                  </ItemActions>
                </button>
              </Item>
            </li>
          ))}
        </ul>
      </ItemGroup>
      <PlusTard open={plusTard} onOpenChange={setPlusTard} />
    </Ecran>
  );
}
