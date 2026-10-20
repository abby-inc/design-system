"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, BadgeCheck, ChevronRight, CircleOff, Pickaxe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DecorativeIcon } from "@/components/ui/decorative-icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";
import { Ecran } from "../_components/ecran";
import { PlusTard } from "../_components/plus-tard";
import { IllustrationSituation } from "../_illustrations/situation";
import { useAller } from "../_lib/aller";
import { useParcours, type Situation as Choix } from "../_lib/parcours";
import { usePlateforme } from "../_lib/proto";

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
  const app = usePlateforme() === "app";

  function choisir(id: Choix) {
    modifier({ situation: id, entreprise: undefined });
    if (id === "creee") aller("recherche");
    else if (id === "immatriculation") setPlusTard(true);
    else aller("formules");
  }

  return (
    <Ecran
      illustration={<IllustrationSituation />}
      // Web : Précédent vers « Faisons connaissance » ; app : le retour est en haut de l'écran.
      actions={
        app ? undefined : (
          <Button variant="secondary" iconLeft={<ArrowLeft />} onClick={() => aller("profil")}>
            Précédent
          </Button>
        )
      }
    >
      <PageHeader title="Où en êtes-vous ?" subtitle="Nous adaptons votre parcours à votre situation." />
      <ItemGroup asChild>
        <ul className="gap-6">
          {CHOIX.map((choix, i) => (
            <li key={choix.id} className="ob-monte" style={{ "--ob-i": i + 1 } as CSSProperties}>
              <Item
                asChild
                variant="outline"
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
