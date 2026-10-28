"use client";

import { useSearchParams } from "next/navigation";

// Mise en page dans le conteneur blanc (retour du 28/10 : la sidebar et la barre du haut ne bougent pas), paramètre
// d'adresse cadre= (temporaire). actuel : colonnes séparées par des filets. tiroir : liste centrée, détail en tiroir
// à droite. entete : un en-tête de page sur toute la largeur, puis liste et détail alignés dessous. pile : une chose à
// la fois, la liste puis le détail en pleine page avec retour et « suivant ».
export type MiseEnPage = "actuel" | "tiroir" | "entete" | "pile";

export function useMiseEnPage(): MiseEnPage {
  const valeur = useSearchParams().get("cadre");
  return valeur === "tiroir" || valeur === "entete" || valeur === "pile"
    ? valeur
    : "actuel";
}
