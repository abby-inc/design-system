"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Liens entre les pages de l'app : on garde le scénario du proto (vue, persona, maturité, formule, compte pro, variante),
// pas les paramètres propres à une page (élément ouvert, compte choisi, transaction, document).

export const RACINE = "/revamp/accueil";
const PROPRES = ["e", "cpt", "t", "doc", "onglet", "filtre"];

export function useLien() {
  const params = useSearchParams();
  return (chemin: string, extra?: Record<string, string>) => {
    const url = new URLSearchParams(params.toString());
    for (const cle of PROPRES) url.delete(cle);
    for (const [cle, valeur] of Object.entries(extra ?? {}))
      url.set(cle, valeur);
    const recherche = url.toString();
    return recherche ? `${chemin}?${recherche}` : chemin;
  };
}

/** Un paramètre propre à la page (élément ouvert, compte, transaction, document), lu et écrit dans l'adresse. */
export function useParametre(
  cle: string,
): [string | null, (valeur: string | null) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const valeur = params.get(cle);
  const changer = (suivante: string | null) => {
    const url = new URLSearchParams(window.location.search);
    if (suivante === null) url.delete(cle);
    else url.set(cle, suivante);
    const recherche = url.toString();
    router.replace(recherche ? `${pathname}?${recherche}` : pathname, {
      scroll: false,
    });
  };
  return [valeur, changer];
}
