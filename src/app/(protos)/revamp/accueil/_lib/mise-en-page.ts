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

// Présence de la marque dans la direction centrée (retour du 28/10 : « chez Wise on capte qu'on est chez eux »),
// paramètre marque= (temporaire), niveaux cumulatifs. sobre : rien. typo : titres et solde en Playfair italique (font-brand).
// picto : typo et un picto Buzzman dans l'en-tête de page. mascotte : typo et la mascotte à la place du picto.
export type Marque = "sobre" | "typo" | "picto" | "mascotte";

export function useMarque(): Marque {
  const valeur = useSearchParams().get("marque");
  return valeur === "typo" || valeur === "picto" || valeur === "mascotte"
    ? valeur
    : "sobre";
}
