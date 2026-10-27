"use client";

import { useSearchParams } from "next/navigation";

// Fond de l'espace App (D14 à D17 du sujet boite-documents-comptes) : neutres chauds, rampe « sable » (fond.css, en
// attendant tokens.css). coquille : fond derrière la sidebar et autour de la page. recul : fond sous les panneaux.
// racine : remappage des rôles gris sur la rampe. Retour du 27/10 « trop prononcé » : variantes plus discrètes en
// comparaison, paramètre d'adresse neutre= (temporaire, retiré une fois le choix fait).
export type OptionNeutre = "sable" | "sable-50" | "sable-25" | "pur" | "sable-clair" | "gris";

const NEUTRES: Record<OptionNeutre, { racine: string; recul: string }> = {
  sable: { racine: "proto-neutre-sable", recul: "bg-muted" },
  "sable-50": { racine: "proto-neutre-sable-50", recul: "bg-muted" },
  "sable-25": { racine: "proto-neutre-sable-25", recul: "bg-muted" },
  pur: { racine: "proto-neutre-pur", recul: "bg-muted" },
  // Même sable, mais le recul prend la teinte la plus claire (50) : moins de surface colorée.
  "sable-clair": { racine: "proto-neutre-sable", recul: "bg-sidebar" },
  // Référence : les gris actuels du DS (froids), sans remappage.
  gris: { racine: "", recul: "bg-muted" },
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
