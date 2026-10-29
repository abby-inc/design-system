"use client";

// États des lignes cliquables (Item) de la boîte et des comptes, choix « plein partout » du 27/10 (D22) : survol
// card-hover (grey-50), choisie muted (grey-100), choisie au survol un cran à peine plus foncé (muted mêlé à 40 % de
// muted-hover, comme le highlight-soft-hover du DS), focus clavier en bordure de 2 px sans halo, jamais d'ombre.
// Le DS reste intact : ces classes surchargent l'Item dans le proto (important : elles passent devant les états du DS).
// À porter dans item.tsx (audit DS).
const ETATS = {
  repos: "focus-visible:ring-0! focus-visible:inset-ring-2!",
  choisie:
    "bg-muted! hover:bg-[color-mix(in_srgb,var(--color-muted),var(--color-muted-hover)_40%)]! focus-visible:ring-0! focus-visible:inset-ring-2!",
};

export function useEtatsLigne() {
  return ETATS;
}
