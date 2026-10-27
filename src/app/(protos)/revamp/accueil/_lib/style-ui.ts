"use client";

import { useSearchParams } from "next/navigation";

// Coquille de l'espace App (sujet boite-documents-comptes, D18 et D19) : seule la coquille (sidebar, bande autour du
// conteneur) se réchauffe, teinte « sable » (fond.css, en attendant tokens.css). Les composants gardent les états du DS.
const FOND = {
  coquille: "bg-sidebar",
  cadre: undefined as string | undefined,
  racine: "proto-neutres-chauds proto-neutre-sable",
};

export function useFond() {
  return FOND;
}

// Retour du 27/10 : sur le sable, le rose de la sidebar manque de contraste (entrée active, compteur, carte d'essai).
// Options en comparaison, paramètre d'adresse rose= (temporaire, retiré une fois le choix fait).
// 0 actuel, a rose soutenu, b blanc et rose, c rose pâle avec liseré, d blanc sans rose.
export type OptionRose = "0" | "a" | "b" | "c" | "d";

export function useRose(): OptionRose {
  const valeur = useSearchParams().get("rose");
  return valeur === "a" || valeur === "b" || valeur === "c" || valeur === "d" ? valeur : "0";
}
