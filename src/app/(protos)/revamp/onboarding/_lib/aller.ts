"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { RACINE, type Slug } from "./ecrans";
import { versApp, type CheminApp } from "./natif";
import { usePlateforme } from "./proto";

/**
 * Navigation entre écrans qui garde les paramètres du proto (?vue=). En vue App, une destination web qui a son
 * équivalent natif y est redirigée (ex. « profil » devient « natif/profil ») : les pages partagées ne changent pas.
 */
export function useAller() {
  const router = useRouter();
  const app = usePlateforme() === "app";
  return useCallback(
    // remplacer : l'écran quitté sort de l'historique (après un paiement, le retour ne rouvre pas le paiement).
    (slug: Slug | CheminApp, { remplacer = false }: { remplacer?: boolean } = {}) => {
      let search = "";
      try {
        // Dans un cadre (web mobile ou app), les paramètres sont portés par la fenêtre du haut : on ne les recopie pas.
        search = window.self === window.top ? window.location.search : "";
      } catch {}
      const cible = `${RACINE}/${app ? versApp(slug) : slug}${search}`;
      if (remplacer) router.replace(cible);
      else router.push(cible);
    },
    [router, app],
  );
}
