"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { FormuleId } from "./formules";
import type { Entreprise } from "./mocks";

// État du parcours : tout ce que l'utilisateur a saisi, gardé d'un écran à l'autre (Précédent ne perd rien).
// Stocké en sessionStorage : partagé avec le cadre mobile (iframe de même origine), effacé à la fermeture de l'onglet.

export type Situation = "creee" | "immatriculation" | "pas-encore";

export type Parcours = {
  email: string;
  motDePasse: string;
  nom: string;
  prenom: string;
  telephone: string;
  /** Pays de l'indicatif (code ISO), France par défaut. */
  pays: string;
  situation?: Situation;
  /** Dernière recherche d'entreprise (écran 4.1). */
  recherche: string;
  entreprise?: Entreprise;
  essaiBusiness?: boolean;
  /** Formule de création choisie (parcours D). */
  formule?: FormuleId;
  /** Inscription par Google ou Apple : adresse déjà vérifiée, ni mot de passe ni code (M1). */
  fournisseur?: boolean;
  /** App : d'où l'on a ouvert « Se connecter » (le retour y ramène). */
  origineConnexion?: "decouverte" | "accueil";
};

const VIDE: Parcours = { email: "", motDePasse: "", nom: "", prenom: "", telephone: "", pays: "FR", recherche: "" };
const CLE = "proto-onboarding";
const EVENEMENT = "proto-parcours";

function lireBrut() {
  try {
    return sessionStorage.getItem(CLE);
  } catch {
    return null;
  }
}

function suivre(rappel: () => void) {
  // « storage » : écriture depuis l'autre document (barre de proto ou cadre mobile) ; EVENEMENT : ce document.
  window.addEventListener(EVENEMENT, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(EVENEMENT, rappel);
    window.removeEventListener("storage", rappel);
  };
}

function ecrire(parcours: Parcours | null) {
  try {
    if (parcours) sessionStorage.setItem(CLE, JSON.stringify(parcours));
    else sessionStorage.removeItem(CLE);
  } catch {}
  window.dispatchEvent(new Event(EVENEMENT));
}

type Contexte = {
  parcours: Parcours;
  modifier: (changes: Partial<Parcours>) => void;
  reinitialiser: () => void;
};

const ParcoursContext = createContext<Contexte | null>(null);

export function ParcoursProvider({ children }: { children: ReactNode }) {
  const brut = useSyncExternalStore(suivre, lireBrut, () => null);
  const parcours = useMemo<Parcours>(() => {
    try {
      return brut ? { ...VIDE, ...JSON.parse(brut) } : VIDE;
    } catch {
      return VIDE;
    }
  }, [brut]);

  const modifier = useCallback((changes: Partial<Parcours>) => {
    let avant = VIDE;
    try {
      const actuel = lireBrut();
      if (actuel) avant = { ...VIDE, ...JSON.parse(actuel) };
    } catch {}
    ecrire({ ...avant, ...changes });
  }, []);

  const reinitialiser = useCallback(() => ecrire(null), []);

  return <ParcoursContext value={{ parcours, modifier, reinitialiser }}>{children}</ParcoursContext>;
}

export function useParcours() {
  const contexte = useContext(ParcoursContext);
  if (!contexte) throw new Error("useParcours : à utiliser dans ParcoursProvider");
  return contexte;
}
