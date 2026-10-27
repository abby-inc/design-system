"use client";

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
