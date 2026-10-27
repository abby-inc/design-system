"use client";

import { useSearchParams } from "next/navigation";

// Coquille de l'espace App (sujet boite-documents-comptes, D18 à D20) : seule la coquille (sidebar, bande autour du
// conteneur) se réchauffe, teinte « sable » (fond.css, en attendant tokens.css). Les composants gardent les états du DS.
// Retour du 27/10 « pas assez présent » : intensités en comparaison, paramètre d'adresse sable= (temporaire).
export type OptionSable = "actuel" | "moyen" | "fort" | "tres";

const CLASSES: Record<OptionSable, string> = {
  actuel: "proto-neutre-sable",
  moyen: "proto-neutre-sable-moyen",
  fort: "proto-neutre-sable-fort",
  tres: "proto-neutre-sable-tres",
};

export function useFond() {
  const valeur = useSearchParams().get("sable") as OptionSable | null;
  return {
    coquille: "bg-sidebar",
    cadre: undefined as string | undefined,
    racine: `proto-neutres-chauds ${CLASSES[valeur ?? "moyen"] ?? CLASSES.moyen}`,
  };
}
