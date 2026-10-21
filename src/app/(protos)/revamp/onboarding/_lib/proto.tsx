"use client";

import { useSyncExternalStore } from "react";

// Contexte du lecteur de proto : la plateforme rendue (web, web mobile, app). Le cadre mobile est une iframe de la
// même route : son nom lui dit quelle plateforme il simule.

/** Nom de l'iframe du lecteur : il dit à l'écran quelle plateforme il simule. */
export const NOM_CADRE = "proto-mobile";
export const NOM_CADRE_APP = "proto-app";

export type Vue = "web" | "responsive" | "app";

/** Plateforme simulée : web (fenêtre du haut), web mobile (cadre 390 px) ou app native (cadre 390 px, rendu app). */
export function usePlateforme(): Vue {
  return useSyncExternalStore(
    rien,
    () => (window.self === window.top ? "web" : window.name === NOM_CADRE_APP ? "app" : "responsive"),
    () => "web",
  );
}

const rien = () => () => {};

/** Taille des boutons d'action : lg (52 px) dans l'app native, sous le pouce ; md (42 px) sur le web. */
export function useTailleBouton(): "lg" | "md" {
  return usePlateforme() === "app" ? "lg" : "md";
}

/**
 * Vrai dans le cadre mobile (iframe) : pas de barre de proto, rendu mobile. Faux côté serveur et pendant
 * l'hydratation (React relit la vraie valeur juste après) : l'écran est toujours rendu par le serveur.
 */
export function useDansCadre() {
  return useSyncExternalStore(
    rien,
    () => window.self !== window.top,
    () => false,
  );
}

const REQUETE_MOBILE = "(max-width: 47.99rem)";

function suivreMobile(rappel: () => void) {
  const requete = window.matchMedia(REQUETE_MOBILE);
  requete.addEventListener("change", rappel);
  return () => requete.removeEventListener("change", rappel);
}

/** Plateforme rendue : mobile sous 768 px (point de rupture md), donc vrai dans le cadre de 390 px. */
export function useMobile() {
  return useSyncExternalStore(
    suivreMobile,
    () => window.matchMedia(REQUETE_MOBILE).matches,
    () => false,
  );
}

const REQUETE_LARGE = "(min-width: 64rem)";

function suivreLarge(rappel: () => void) {
  const requete = window.matchMedia(REQUETE_LARGE);
  requete.addEventListener("change", rappel);
  return () => requete.removeEventListener("change", rappel);
}

/** Ordinateur : 1024 px et plus (point de rupture lg). En dessous, paiement et comparatif passent en version compacte. */
export function useLarge() {
  return useSyncExternalStore(suivreLarge, () => window.matchMedia(REQUETE_LARGE).matches, () => true);
}
