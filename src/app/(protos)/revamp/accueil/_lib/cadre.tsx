"use client";

import { createContext, use, type ReactNode } from "react";

// Cadre de l'app native : l'écran d'iPhone où se montent les surcouches (Dialog, Sheet, Select en feuille) pour qu'elles
// restent dans le téléphone. Sur le web, pas de cadre : les surcouches suivent la fenêtre.

type Cadre = { app: boolean; conteneur: HTMLElement | null };

const CadreContexte = createContext<Cadre>({ app: false, conteneur: null });

export function CadreProvider({
  valeur,
  children,
}: {
  valeur: Cadre;
  children: ReactNode;
}) {
  return <CadreContexte value={valeur}>{children}</CadreContexte>;
}

/** Plateforme et conteneur des surcouches. Dans l'app : presentation « sheet » ou « stack », montées dans le cadre. */
export function useCadre() {
  return use(CadreContexte);
}
