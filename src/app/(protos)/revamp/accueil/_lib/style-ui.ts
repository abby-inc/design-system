"use client";

import { useSearchParams } from "next/navigation";

// Fond de l'espace App en cours de comparaison (retour de Romain du 27/10 : « le gris vient d'où ? », couleur de la
// sidebar). Paramètre d'adresse du proto, temporaire : retiré une fois le choix fait.
// coquille : fond derrière la sidebar et autour de la page. recul : fond sous les panneaux (boîte, comptes).
export type OptionFond = "0" | "a" | "b" | "c" | "d" | "sable" | "lin" | "pierre";

const FONDS: Record<OptionFond, { coquille: string; recul: string; cadre?: string; racine?: string }> = {
  // Actuel : sidebar grey-50, recul muted (grey-100, gris bleuté).
  "0": { coquille: "bg-sidebar", recul: "bg-muted" },
  // Beige : canvas (beige-100, le fond des illustrations) pour la coquille et le recul.
  a: { coquille: "bg-canvas", recul: "bg-canvas" },
  // Blanc et beige : coquille blanche, page cerclée, recul beige.
  b: { coquille: "bg-background", recul: "bg-canvas", cadre: "ring-1 ring-border" },
  // Gris clair partout : sidebar grey-50 jusque sous les panneaux, moins de contraste.
  c: { coquille: "bg-sidebar", recul: "bg-sidebar" },
  // Neutres chauds : même structure que l'actuel, rôles gris remappés sur la rampe beige (fond.css, thème clair).
  d: { coquille: "bg-sidebar", recul: "bg-muted", racine: "proto-neutres-chauds proto-neutre-beige" },
  // Neutres chauds sur une nouvelle rampe (D16 : le beige du DS est trop vert). Propositions dans fond.css.
  sable: { coquille: "bg-sidebar", recul: "bg-muted", racine: "proto-neutres-chauds proto-neutre-sable" },
  lin: { coquille: "bg-sidebar", recul: "bg-muted", racine: "proto-neutres-chauds proto-neutre-lin" },
  pierre: { coquille: "bg-sidebar", recul: "bg-muted", racine: "proto-neutres-chauds proto-neutre-pierre" },
};

export function useFond() {
  const params = useSearchParams();
  const option = (params.get("fond") ?? "0") as OptionFond;
  return FONDS[option] ?? FONDS["0"];
}
