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

// Haut d'écran (retour du 28/10 : « 1/3 de l'écran sans contenu »), paramètre haut= (temporaire, à comparer).
// actuel : barre de recherche au-dessus du conteneur, en-tête titre puis sous-titre. lateral : la recherche et
// l'assistant montent dans la sidebar, le conteneur prend toute la hauteur. compact : en-tête sur une ligne, titre
// plus petit et compte à côté. tout : les deux, retenu par défaut le 28/10 (titre, recherche et assistant réduits).
// milieu (retenu le 28/10 au soir, « un juste milieu ») : la barre du haut reste mais s'affine (recherche 32 px,
// assistant 32 px en rose), titre 22 px et sous-titre dessous, conteneur moins haut.
export type Haut = "actuel" | "milieu" | "lateral" | "compact" | "tout";

export function useHaut() {
  const valeur = useSearchParams().get("haut");
  const haut: Haut =
    valeur === "actuel" ||
    valeur === "lateral" ||
    valeur === "compact" ||
    valeur === "tout"
      ? valeur
      : "milieu";
  return {
    haut,
    barreLaterale: haut === "lateral" || haut === "tout",
    barreFine: haut === "milieu",
    enTete:
      haut === "compact" || haut === "tout"
        ? ("ligne" as const)
        : haut === "milieu"
          ? ("milieu" as const)
          : ("grand" as const),
  };
}
