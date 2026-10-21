"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyActions } from "@/components/ui/empty";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Mascotte } from "@/components/ui/mascotte";
import { PageHeader } from "@/components/ui/page-header";
import { Ecran } from "../_components/ecran";
import { useAller } from "../_lib/aller";
import { formule } from "../_lib/formules";
import { useParcours } from "../_lib/parcours";

const SITUATIONS = {
  creee: "Entreprise déjà créée",
  immatriculation: "En cours d’immatriculation",
  "pas-encore": "Pas encore d’entreprise",
} as const;

// Fin du proto (hors specs, M7) : l'arrivée dans l'app n'est pas définie. Récapitule ce que le parcours a recueilli.
export default function Arrivee() {
  const { parcours, reinitialiser } = useParcours();
  const aller = useAller();
  const parcoursLettre = !parcours.situation
    ? "?"
    : parcours.situation === "creee"
      ? parcours.entreprise
        ? "A"
        : "B"
      : parcours.situation === "immatriculation"
        ? "C"
        : "D";

  const lignes = [
    { titre: "Parcours", valeur: `${parcoursLettre} · ${parcours.situation ? SITUATIONS[parcours.situation] : "non renseigné"}` },
    { titre: "Compte", valeur: parcours.email || "non renseigné" },
    { titre: "Nom", valeur: [parcours.prenom, parcours.nom].filter(Boolean).join(" ") || "non renseigné" },
    {
      titre: "Entreprise",
      valeur: parcours.entreprise
        ? `${parcours.entreprise.raisonSociale} ${parcours.entreprise.forme} · SIRET ${parcours.entreprise.siret}`
        : "à compléter plus tard",
    },
    parcours.situation === "pas-encore"
      ? { titre: "Création d’entreprise", valeur: parcours.formule ? `${formule(parcours.formule).nom}, payée` : "aucune formule choisie" }
      : { titre: "Essai Business", valeur: parcours.essaiBusiness ? "activé, 14 jours" : "non, version gratuite" },
  ];

  return (
    <Ecran gabarit="libre">
      <div className="flex flex-col items-center gap-6">
        <Mascotte expression="content" />
        <PageHeader
          align="center"
          title="Fin du proto : l’utilisateur arrive dans l’app"
          subtitle="La page d’arrivée n’est pas encore définie. Voici ce que le parcours a recueilli."
        />
      </div>
      <ItemGroup asChild>
        <ul>
          {lignes.map((ligne) => (
            <Item key={ligne.titre} asChild variant="muted">
              <li>
                <ItemContent>
                  <ItemDescription>{ligne.titre}</ItemDescription>
                  <ItemTitle>{ligne.valeur}</ItemTitle>
                </ItemContent>
              </li>
            </Item>
          ))}
        </ul>
      </ItemGroup>
      <EmptyActions>
        <Button
          variant="outline"
          iconLeft={<RotateCcw />}
          onClick={() => {
            reinitialiser();
            aller("inscription");
          }}
        >
          Recommencer le parcours
        </Button>
      </EmptyActions>
    </Ecran>
  );
}
