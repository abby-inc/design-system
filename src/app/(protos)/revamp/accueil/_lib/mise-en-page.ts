"use client";

import { useSearchParams } from "next/navigation";

// Mise en page dans le conteneur blanc (sidebar et barre du haut fixes), deux directions d'après les références
// envoyées le 28/10, paramètre d'adresse cadre= (temporaire). actuel : colonnes séparées par des filets. dense (Linear) :
// barre d'outils fine en tête de chaque volet, lignes serrées sur une ligne, groupes en bandeaux gris, propriétés à
// droite du détail. centre (Wise) : une colonne de lecture centrée, grands titres, pastilles d'action, lignes aérées à
// icône ronde, le détail en page avec un bouton retour rond.
// Choix du 28/10 : centre par défaut (colonne de 64 rem au plus, détail à 42 rem) ; actuel et dense restent
// rejouables le temps de valider.
export type MiseEnPage = "actuel" | "dense" | "centre";

export function useMiseEnPage(): MiseEnPage {
  const valeur = useSearchParams().get("cadre");
  return valeur === "dense" || valeur === "actuel" ? valeur : "centre";
}

