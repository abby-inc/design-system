"use client";

import { useSearchParams } from "next/navigation";

// Fond de l'espace App (sujet boite-documents-comptes) : seule la coquille se réchauffe (fond.css, retour du 27/10).
// coquille : fond derrière la sidebar et autour de la page. recul : fond sous les panneaux, le même que la sidebar.
// racine : remappage des rôles de la sidebar sur la rampe chaude. Retour du 27/10 « trop prononcé » : variantes plus discrètes en
// comparaison de l'intensité de la coquille, paramètre d'adresse neutre= (temporaire, retiré une fois le choix fait).
export type OptionNeutre = "sable" | "sable-fort" | "sable-50" | "sable-25" | "pur" | "gris";

const NEUTRES: Record<OptionNeutre, { racine: string; recul: string }> = {
  sable: { racine: "proto-neutre-sable", recul: "bg-sidebar" },
  "sable-50": { racine: "proto-neutre-sable-50", recul: "bg-sidebar" },
  "sable-25": { racine: "proto-neutre-sable-25", recul: "bg-sidebar" },
  pur: { racine: "proto-neutre-pur", recul: "bg-sidebar" },
  "sable-fort": { racine: "proto-neutre-sable-fort", recul: "bg-sidebar" },
  // Référence : les gris actuels du DS (froids), sans remappage.
  gris: { racine: "", recul: "bg-sidebar" },
};

export function useFond() {
  const params = useSearchParams();
  const option = NEUTRES[(params.get("neutre") ?? "sable") as OptionNeutre] ?? NEUTRES.sable;
  return {
    coquille: "bg-sidebar",
    recul: option.recul,
    cadre: undefined as string | undefined,
    racine: option.racine ? `proto-neutres-chauds ${option.racine}` : "",
  };
}
