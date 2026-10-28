"use client";

import { useSearchParams } from "next/navigation";

// Mise en page du conteneur général, trois concepts en comparaison (critique du 28/10) : paramètre d'adresse cadre=
// (temporaire). actuel : sidebar, barre de recherche, un conteneur blanc. rail : sidebar de 80 px, icône et libellé
// court. tiroir : liste pleine largeur, détail en tiroir à droite. barre : navigation horizontale dans la barre du haut,
// conteneur pleine largeur.
export type MiseEnPage = "actuel" | "rail" | "tiroir" | "barre";

export function useMiseEnPage(): MiseEnPage {
  const valeur = useSearchParams().get("cadre");
  return valeur === "rail" || valeur === "tiroir" || valeur === "barre" ? valeur : "actuel";
}
