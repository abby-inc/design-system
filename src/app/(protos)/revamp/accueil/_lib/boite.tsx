"use client";

import {
  createContext,
  use,
  useCallback,
  useState,
  type ReactNode,
} from "react";
import { premiersPas, tacheComptePro } from "./donnees";
import { ELEMENTS_ACTIF, TRANSACTIONS, type Element } from "./compta";
import { useEtat } from "./etat";

// État partagé de la boîte de réception et des comptes : éléments traités, transactions confirmées, justificatifs
// déposés. En mémoire de la page seulement. Une transaction confirmée dans la boîte l'est aussi dans Comptes (CA2).

type Contexte = {
  elements: Element[];
  traites: Set<string>;
  traiter: (id: string) => void;
  /** Annule un « traiter » (message d'annulation de la Boîte). */
  retablir: (id: string) => void;
  confirmees: Set<string>;
  confirmer: (ids: string[]) => void;
  deposes: Set<string>;
  deposer: (ids: string[]) => void;
  aTraiter: number;
};

const BoiteContexte = createContext<Contexte | null>(null);

export function BoiteProvider({ children }: { children: ReactNode }) {
  const { etat } = useEtat();
  const [traites, setTraites] = useState<Set<string>>(() => new Set());
  const [confirmees, setConfirmees] = useState<Set<string>>(() => new Set());
  const [deposes, setDeposes] = useState<Set<string>>(() => new Set());

  const elements = elementsDe(etat.maturite, etat.persona, etat.compte);
  const ajouter = (set: Set<string>, ids: string[]) =>
    new Set([...set, ...ids]);
  const traiter = useCallback(
    (id: string) => setTraites((avant) => ajouter(avant, [id])),
    [],
  );
  const retablir = useCallback(
    (id: string) =>
      setTraites((avant) => {
        const suivant = new Set(avant);
        suivant.delete(id);
        return suivant;
      }),
    [],
  );
  const confirmer = useCallback(
    (ids: string[]) => setConfirmees((avant) => ajouter(avant, ids)),
    [],
  );
  const deposer = useCallback(
    (ids: string[]) => setDeposes((avant) => ajouter(avant, ids)),
    [],
  );
  const aTraiter = elements.filter(
    (e) => e.aTraiter && !traites.has(e.id),
  ).length;

  return (
    <BoiteContexte
      value={{
        elements,
        traites,
        traiter,
        retablir,
        confirmees,
        confirmer,
        deposes,
        deposer,
        aTraiter,
      }}
    >
      {children}
    </BoiteContexte>
  );
}

export function useBoite() {
  const contexte = use(BoiteContexte);
  if (!contexte) throw new Error("useBoite hors de BoiteProvider");
  return contexte;
}

/** Éléments de la boîte selon le scénario : au premier jour, les premiers pas ; ensuite, ce qu'Abby a préparé. */
function elementsDe(
  maturite: ReturnType<typeof useEtat>["etat"]["maturite"],
  persona: ReturnType<typeof useEtat>["etat"]["persona"],
  compte: ReturnType<typeof useEtat>["etat"]["compte"],
): Element[] {
  const kyc = tacheComptePro(compte);
  const elementCompte: Element[] = kyc
    ? [
        {
          id: "kyc",
          type: "compte-pro",
          source: "Compte pro",
          quand: "Hier",
          titre: kyc.titre,
          resume: kyc.raison,
          aTraiter: compte !== "en-cours",
          urgent: kyc.urgente,
        },
      ]
    : [];
  if (maturite === "premier-jour") {
    return [
      ...premiersPas(persona).map((t): Element => ({
        id: t.id,
        type: "tache",
        source: "Premiers pas",
        quand: "Aujourd’hui",
        titre: t.titre,
        resume: t.raison,
        aTraiter: true,
        urgent: t.urgente,
      })),
      ...elementCompte,
    ];
  }
  return [...elementCompte, ...ELEMENTS_ACTIF];
}

/** Transactions encore à confirmer, hors celles confirmées pendant la démo. */
export function useAConfirmer() {
  const { confirmees } = useBoite();
  return TRANSACTIONS.filter((t) => t.aConfirmer && !confirmees.has(t.id));
}
