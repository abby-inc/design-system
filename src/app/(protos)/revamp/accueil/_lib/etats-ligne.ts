"use client";

import { useSearchParams } from "next/navigation";

// États des lignes cliquables (Item) de la boîte et des comptes (retours du 27/10) : focus trop présent ; survol d'une
// ligne choisie trop lourd ; puis, sur l'option « contour » : survol plein et choisie en filet, incohérent, et pas
// d'ombre. Options en comparaison, paramètre d'adresse etat= (temporaire). Le DS reste intact : ces classes surchargent
// l'Item dans le proto (important : elles passent devant les états du DS). L'option retenue ira dans item.tsx (audit DS).
// Toutes les couleurs sont des rôles du DS : card-hover (grey-50), muted (grey-100), border (grey-200),
// focus-border (grey-400).
export type OptionEtat = "0" | "b" | "plein" | "contour" | "mixte";

/** Classes ajoutées à une ligne, selon qu'elle est choisie (ouverte) ou non. */
const ETATS: Record<OptionEtat, { repos: string; choisie: string }> = {
  // DS : survol card-hover, choisie muted, choisie au survol muted-hover ; focus halo 3 px et bordure grise.
  "0": { repos: "", choisie: "" },
  // B (27/10) : survol plein, choisie blanche en filet et ombre ; focus bordure 2 px.
  b: {
    repos: "focus-visible:ring-0! focus-visible:inset-ring-2!",
    choisie:
      "bg-background! inset-ring inset-ring-border shadow-xs hover:bg-background! focus-visible:ring-0! focus-visible:inset-ring-2!",
  },
  // Plein partout : survol card-hover, choisie muted qui ne bouge plus au survol ; focus bordure 2 px, sans halo.
  plein: {
    repos: "focus-visible:ring-0! focus-visible:inset-ring-2!",
    choisie: "bg-muted! hover:bg-muted! focus-visible:ring-0! focus-visible:inset-ring-2!",
  },
  // Contour partout : survol en filet, choisie en filet plus marqué, jamais de fond ; focus bordure 2 px.
  contour: {
    repos:
      "hover:bg-background! hover:inset-ring hover:inset-ring-border focus-visible:ring-0! focus-visible:inset-ring-2!",
    choisie:
      "bg-background! inset-ring inset-ring-focus-border hover:bg-background! focus-visible:ring-0! focus-visible:inset-ring-2!",
  },
  // Mixte : survol card-hover, choisie card-hover et filet (le survol, en plus marqué) ; focus bordure 2 px.
  mixte: {
    repos: "focus-visible:ring-0! focus-visible:inset-ring-2!",
    choisie:
      "bg-card-hover! inset-ring inset-ring-border hover:bg-card-hover! focus-visible:ring-0! focus-visible:inset-ring-2!",
  },
};

/** Option « plein » par défaut en attendant le choix ; etat= pour les autres. */
export function useEtatsLigne() {
  const option = (useSearchParams().get("etat") ?? "plein") as OptionEtat;
  return ETATS[option] ?? ETATS.plein;
}

type Etat = "repos" | "survol" | "choisie" | "choisieSurvol" | "focus" | "focusSurvol";

/** Rendu figé d'un état, pour la planche de comparaison (sans pseudo-classes). */
export const PLANCHE: Record<OptionEtat, Record<Etat, string>> = {
  "0": {
    repos: "bg-background",
    survol: "bg-card-hover",
    choisie: "bg-muted",
    choisieSurvol: "bg-muted-hover",
    focus: "bg-background ring-[3px] ring-ring inset-ring inset-ring-focus-border",
    focusSurvol: "bg-card-hover ring-[3px] ring-ring inset-ring inset-ring-focus-border",
  },
  b: {
    repos: "bg-background",
    survol: "bg-card-hover",
    choisie: "bg-background inset-ring inset-ring-border shadow-xs",
    choisieSurvol: "bg-background inset-ring inset-ring-border shadow-xs",
    focus: "bg-background inset-ring-2 inset-ring-focus-border",
    focusSurvol: "bg-card-hover inset-ring-2 inset-ring-focus-border",
  },
  plein: {
    repos: "bg-background",
    survol: "bg-card-hover",
    choisie: "bg-muted",
    choisieSurvol: "bg-muted",
    focus: "bg-background inset-ring-2 inset-ring-focus-border",
    focusSurvol: "bg-card-hover inset-ring-2 inset-ring-focus-border",
  },
  contour: {
    repos: "bg-background",
    survol: "bg-background inset-ring inset-ring-border",
    choisie: "bg-background inset-ring inset-ring-focus-border",
    choisieSurvol: "bg-background inset-ring inset-ring-focus-border",
    focus: "bg-background inset-ring-2 inset-ring-focus-border",
    focusSurvol: "bg-background inset-ring-2 inset-ring-focus-border",
  },
  mixte: {
    repos: "bg-background",
    survol: "bg-card-hover",
    choisie: "bg-card-hover inset-ring inset-ring-border",
    choisieSurvol: "bg-card-hover inset-ring inset-ring-border",
    focus: "bg-background inset-ring-2 inset-ring-focus-border",
    focusSurvol: "bg-card-hover inset-ring-2 inset-ring-focus-border",
  },
};
