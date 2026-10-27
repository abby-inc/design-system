"use client";

import { useSearchParams } from "next/navigation";

// Options d'UI en cours de comparaison (retour de Romain du 27/10 : sidebar trop froide, hiérarchie trop faible).
// Paramètres d'adresse du proto, temporaires : retirés une fois le choix fait.
// sb : sidebar (0 actuel, a rose, b marine, c carte). hi : hiérarchie de la boîte (0 actuel, a titres marqués, b panneaux, c accent).
export type OptionSidebar = "0" | "a" | "b" | "c";
export type OptionHierarchie = "0" | "a" | "b" | "c";

export function useStyleUi() {
  const params = useSearchParams();
  const sb = (params.get("sb") ?? "0") as OptionSidebar;
  const hi = (params.get("hi") ?? "0") as OptionHierarchie;
  return { sb, hi };
}
