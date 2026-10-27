"use client";

import {
  createContext,
  use,
  useCallback,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type {
  ComptePro,
  Formule,
  Maturite,
  PersonaId,
  PistePremiersPas,
} from "./donnees";

// État du proto, dans l'adresse : un lien copié retombe sur le même cas (persona, maturité, variante, vue).
// Les tâches cochées restent en mémoire de la page seulement.

export type Vue = "web" | "app";
export type Variante = 1 | 2 | 3;

export type Etat = {
  persona: PersonaId;
  maturite: Maturite;
  formule: Formule;
  compte: ComptePro;
  piste: PistePremiersPas;
  variante: Variante;
  vue: Vue;
};

const DEFAUTS: Etat = {
  persona: "micro",
  maturite: "premier-jour",
  formule: "essai",
  compte: "non-ouvert",
  piste: "a",
  variante: 1,
  vue: "web",
};

const CLES: Record<keyof Etat, string> = {
  persona: "persona",
  maturite: "maturite",
  formule: "formule",
  compte: "compte",
  piste: "piste",
  variante: "v",
  vue: "vue",
};

type Contexte = {
  etat: Etat;
  changer: (changes: Partial<Etat>) => void;
  faites: Set<string>;
  basculerFaite: (id: string) => void;
  reinitialiser: () => void;
};

const EtatContexte = createContext<Contexte | null>(null);

export function EtatProvider({ children }: { children: ReactNode }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [faites, setFaites] = useState<Set<string>>(() => new Set());

  const lire = <K extends keyof Etat>(cle: K): Etat[K] => {
    const brut = params.get(CLES[cle]);
    if (brut === null) return DEFAUTS[cle];
    return (cle === "variante" ? Number(brut) : brut) as Etat[K];
  };
  const etat: Etat = {
    persona: lire("persona"),
    maturite: lire("maturite"),
    // Création d'entreprise : la formule de création est payée, pas d'essai.
    formule: lire("persona") === "creation" ? "creation" : lire("formule"),
    compte: lire("compte"),
    piste: lire("piste"),
    variante: ([1, 2, 3].includes(lire("variante"))
      ? lire("variante")
      : 1) as Variante,
    vue: lire("vue"),
  };

  const changer = useCallback(
    (changes: Partial<Etat>) => {
      const url = new URLSearchParams(window.location.search);
      for (const [cle, valeur] of Object.entries(changes) as [
        keyof Etat,
        Etat[keyof Etat],
      ][]) {
        if (valeur === DEFAUTS[cle]) url.delete(CLES[cle]);
        else url.set(CLES[cle], String(valeur));
      }
      const recherche = url.toString();
      router.replace(recherche ? `${pathname}?${recherche}` : pathname, {
        scroll: false,
      });
      // Changer de persona ou de maturité repart d'une liste de tâches neuve.
      if (changes.persona || changes.maturite) setFaites(new Set());
    },
    [pathname, router],
  );

  const basculerFaite = useCallback((id: string) => {
    setFaites((avant) => {
      const suivant = new Set(avant);
      if (suivant.has(id)) suivant.delete(id);
      else suivant.add(id);
      return suivant;
    });
  }, []);

  const reinitialiser = useCallback(() => {
    setFaites(new Set());
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return (
    <EtatContexte
      value={{ etat, changer, faites, basculerFaite, reinitialiser }}
    >
      {children}
    </EtatContexte>
  );
}

export function useEtat() {
  const contexte = use(EtatContexte);
  if (!contexte) throw new Error("useEtat hors de EtatProvider");
  return contexte;
}
