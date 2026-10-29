"use client";

// Coquille de l'espace App (sujet boite-documents-comptes, D18 à D23) : seule la coquille (sidebar, bande autour du
// conteneur) se réchauffe, sable « moyen » (fond.css, en attendant tokens.css). Les composants gardent les états du DS.
const FOND = {
  coquille: "bg-sidebar",
  cadre: undefined as string | undefined,
  racine: "proto-neutres-chauds",
};

export function useFond() {
  return FOND;
}
