"use client";

import { ChevronRight } from "lucide-react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { cn } from "@/lib/utils";
import { IconeSource } from "../_components/source";
import { PLANCHE, type OptionEtat } from "../_lib/etats-ligne";

// Planche de comparaison des états d'une ligne (outil du proto, hors parcours) : chaque état est figé par ses classes,
// pour le voir sans survoler ni tabuler. Options décrites dans _lib/etats-ligne.ts.
const OPTIONS: { id: OptionEtat; nom: string }[] = [
  { id: "b", nom: "B (avant)" },
  { id: "plein", nom: "Plein partout" },
  { id: "contour", nom: "Contour partout" },
  { id: "mixte", nom: "Mixte" },
];

const ETATS = [
  { cle: "repos", nom: "Repos" },
  { cle: "survol", nom: "Survol" },
  { cle: "choisie", nom: "Choisie" },
  { cle: "choisieSurvol", nom: "Choisie, survol" },
  { cle: "focus", nom: "Focus clavier" },
  { cle: "focusSurvol", nom: "Focus, survol" },
] as const;

export default function Page() {
  return (
    <div className="flex flex-col gap-8 p-8">
      <h1 className="text-heading-lg">États d’une ligne</h1>
      <div className="grid grid-cols-[8rem_repeat(4,minmax(0,1fr))] items-center gap-x-6 gap-y-3">
        <span />
        {OPTIONS.map((o) => (
          <span key={o.id} className="text-label-md">
            {o.nom}
          </span>
        ))}
        {ETATS.map((e) => (
          <Ligne key={e.cle} nom={e.nom} cle={e.cle} />
        ))}
      </div>
    </div>
  );
}

function Ligne({
  nom,
  cle,
}: {
  nom: string;
  cle: (typeof ETATS)[number]["cle"];
}) {
  return (
    <>
      <span className="text-body-sm text-muted-foreground">{nom}</span>
      {OPTIONS.map((o) => (
        <Item key={o.id} className={cn("gap-3 p-3", PLANCHE[o.id][cle])}>
          <ItemMedia>
            <IconeSource source="Facturation" />
          </ItemMedia>
          <ItemContent>
            <span className="text-body-xs text-muted-foreground">
              Facturation · Hier
            </span>
            <ItemTitle>Facture reçue de Free Pro</ItemTitle>
            <ItemDescription>39,99 €, à valider ou contester</ItemDescription>
          </ItemContent>
          <ItemActions>
            <ChevronRight aria-hidden />
          </ItemActions>
        </Item>
      ))}
    </>
  );
}
