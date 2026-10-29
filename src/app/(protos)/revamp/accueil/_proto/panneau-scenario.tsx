"use client";

import { ChoiceChip, ChoiceChipGroup } from "@/components/ui/choice-chip";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  PERSONAS,
  type ComptePro,
  type Formule,
  type Maturite,
  type PersonaId,
  type PistePremiersPas,
} from "../_lib/donnees";
import { useEtat } from "../_lib/etat";

// Panneau « Scénario » (choix B du 23/10) : le cas affiché par le proto, réglage par réglage, tous les choix visibles.
// Avec le voile du DS (demande du 23/10) : l'accueil reste visible derrière et change à chaque choix. Rangé comme le
// panneau Démo de l'onboarding.

type Reglage = {
  cle: "persona" | "maturite" | "piste" | "formule" | "compte";
  titre: string;
  aide?: string;
  choix: { valeur: string; libelle: string }[];
  desactive?: boolean;
};

export function PanneauScenario({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { etat, changer } = useEtat();
  const creation = etat.persona === "creation";

  const reglages: Reglage[] = [
    {
      cle: "persona",
      titre: "Persona",
      choix: PERSONAS.map((p) => ({ valeur: p.id, libelle: p.libelle })),
    },
    {
      cle: "maturite",
      titre: "Maturité",
      choix: [
        { valeur: "premier-jour", libelle: "Premier jour" },
        { valeur: "actif", libelle: "Actif" },
      ],
    },
    {
      cle: "piste",
      titre: "Premiers pas (Q12)",
      aide:
        etat.maturite === "premier-jour"
          ? "Accueil seulement."
          : "Accueil, au premier jour seulement.",
      desactive: etat.maturite !== "premier-jour",
      choix: [
        { valeur: "a", libelle: "a, dans À faire" },
        { valeur: "b", libelle: "b, tuile à part" },
        { valeur: "c", libelle: "c, groupe épinglé" },
      ],
    },
    {
      cle: "formule",
      titre: "Formule",
      aide: creation
        ? "La création d’entreprise a sa propre formule."
        : undefined,
      desactive: creation,
      choix: creation
        ? [{ valeur: "creation", libelle: "Formule de création" }]
        : [
            { valeur: "essai", libelle: "Essai Business" },
            { valeur: "gratuite", libelle: "Gratuite" },
          ],
    },
    {
      cle: "compte",
      titre: "Compte pro",
      aide: "États de Swan : pièces demandées, vérification (compte limité), suspendu, refusé.",
      choix: [
        { valeur: "non-ouvert", libelle: "Non ouvert" },
        { valeur: "pieces", libelle: "Pièces demandées" },
        { valeur: "en-cours", libelle: "Vérification" },
        { valeur: "ouvert", libelle: "Ouvert" },
        { valeur: "suspendu", libelle: "Suspendu" },
        { valeur: "refuse", libelle: "Refusé" },
      ],
    },
  ];

  function choisir(cle: Reglage["cle"], valeur: string) {
    if (cle === "persona") changer({ persona: valeur as PersonaId });
    else if (cle === "maturite") changer({ maturite: valeur as Maturite });
    else if (cle === "piste") changer({ piste: valeur as PistePremiersPas });
    else if (cle === "formule") changer({ formule: valeur as Formule });
    else changer({ compte: valeur as ComptePro });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetTitle>Scénario</SheetTitle>
        <SheetDescription>
          Le cas affiché par le proto. Le lien de la page le garde.
        </SheetDescription>
        <SheetBody className="flex flex-col gap-6">
          {reglages.map((reglage) => (
            <div key={reglage.cle} className="flex flex-col gap-1">
              <ChoiceChipGroup
                legend={reglage.titre}
                disabled={reglage.desactive}
              >
                {reglage.choix.map((choix) => (
                  <ChoiceChip
                    key={choix.valeur}
                    name={`scenario-${reglage.cle}`}
                    value={choix.valeur}
                    checked={etat[reglage.cle] === choix.valeur}
                    onChange={() => choisir(reglage.cle, choix.valeur)}
                  >
                    {choix.libelle}
                  </ChoiceChip>
                ))}
              </ChoiceChipGroup>
              {reglage.aide && (
                <p className="text-body-sm text-muted-foreground">
                  {reglage.aide}
                </p>
              )}
            </div>
          ))}
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
