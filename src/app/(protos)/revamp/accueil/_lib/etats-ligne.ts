"use client";

import { useSearchParams } from "next/navigation";

// États des lignes cliquables (Item) de la boîte, des comptes et des documents : retour du 27/10, « focus trop présent,
// pire au survol d'un élément qui a le focus ; survol d'un élément choisi trop lourd ». Options en comparaison,
// paramètre d'adresse etat= (temporaire). Le DS reste intact : ces classes surchargent l'Item dans le proto seulement
// (important : elles passent devant les états du DS). Si une option est retenue, elle va dans item.tsx (audit DS).
export type OptionEtat = "0" | "a" | "b";

/** Classes ajoutées à une ligne, selon qu'elle est choisie (ouverte) ou non. */
const ETATS: Record<OptionEtat, { repos: string; choisie: string }> = {
  // DS : survol card-hover, choisie muted, choisie au survol muted-hover ; focus halo 3 px et bordure grise.
  "0": { repos: "", choisie: "" },
  // Calme : survol muted à moitié, choisie muted sans assombrissement au survol ; focus en halo fin, sans bordure.
  a: {
    repos:
      "hover:bg-muted/50! focus-visible:ring-2! focus-visible:inset-ring-0!",
    choisie:
      "bg-muted! hover:bg-muted! focus-visible:ring-2! focus-visible:inset-ring-0!",
  },
  // Contour : choisie en blanc avec filet et ombre légère (comme l'entrée active de la sidebar), survol sans effet ;
  // focus en bordure de 2 px, sans halo.
  b: {
    repos: "focus-visible:ring-0! focus-visible:inset-ring-2!",
    choisie:
      "bg-background! inset-ring inset-ring-border shadow-xs hover:bg-background! focus-visible:ring-0! focus-visible:inset-ring-2!",
  },
};

/** Option B « contour » retenue le 27/10 par défaut ; etat=0 ou etat=a pour revoir les autres. */
export function useEtatsLigne() {
  const option = (useSearchParams().get("etat") ?? "b") as OptionEtat;
  return ETATS[option] ?? ETATS.b;
}

/** Rendu figé d'un état, pour la planche de comparaison (sans pseudo-classes). */
export const PLANCHE: Record<
  OptionEtat,
  Record<
    "repos" | "survol" | "choisie" | "choisieSurvol" | "focus" | "focusSurvol",
    string
  >
> = {
  "0": {
    repos: "bg-background",
    survol: "bg-card-hover",
    choisie: "bg-muted",
    choisieSurvol: "bg-muted-hover",
    focus:
      "bg-background ring-[3px] ring-ring inset-ring inset-ring-focus-border",
    focusSurvol:
      "bg-card-hover ring-[3px] ring-ring inset-ring inset-ring-focus-border",
  },
  a: {
    repos: "bg-background",
    survol: "bg-muted/50",
    choisie: "bg-muted",
    choisieSurvol: "bg-muted",
    focus: "bg-background ring-2 ring-ring",
    focusSurvol: "bg-muted/50 ring-2 ring-ring",
  },
  b: {
    repos: "bg-background",
    survol: "bg-card-hover",
    choisie: "bg-background inset-ring inset-ring-border shadow-xs",
    choisieSurvol: "bg-background inset-ring inset-ring-border shadow-xs",
    focus: "bg-background inset-ring-2 inset-ring-focus-border",
    focusSurvol: "bg-card-hover inset-ring-2 inset-ring-focus-border",
  },
};
