"use client";

// Fond de l'espace App (choix du 27/10, D14 à D17 du sujet boite-documents-comptes) : neutres chauds sur la rampe
// « sable » (fond.css, en attendant tokens.css). coquille : fond derrière la sidebar et autour de la page.
// recul : fond sous les panneaux (boîte, comptes, documents). racine : remappage des rôles gris sur la rampe sable.
const FOND = {
  coquille: "bg-sidebar",
  recul: "bg-muted",
  cadre: undefined as string | undefined,
  racine: "proto-neutres-chauds proto-neutre-sable",
};

export function useFond() {
  return FOND;
}
