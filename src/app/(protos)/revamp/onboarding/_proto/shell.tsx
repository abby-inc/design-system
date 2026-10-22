"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { lien, RACINE } from "../_lib/ecrans";
import { cheminPourVue } from "../_lib/natif";
import { ParcoursProvider, useParcours } from "../_lib/parcours";
import { NOM_CADRE, NOM_CADRE_APP, useDansCadre, usePlateforme, type Vue } from "../_lib/proto";
import { BarreAccueil, BarreEtat, useTeintesCadre } from "./barres-appareil";
import "./appareil.css";
import { ecranVoisin, Outils, VUES } from "./outils";
import { PanneauDemo } from "./panneau-demo";

// Lecteur du proto : dock flottant en bas (outils : écran, web / mobile, démo, réinitialiser, thème ; et sélecteur
// de variantes retiré : une seule version, celle du Figma). Rien au-dessus de l'écran : le proto occupe toute la fenêtre, comme l'app.
// Trois vues : Web (la fenêtre), Web mobile (iframe de 390 px) et App (iframe de 390 px
// dans un cadre de téléphone, rendu app : actions collées en bas). Les vrais points de rupture s'appliquent.
// Dans l'iframe, ce composant ne rend que l'écran, et signale chaque changement de page à la fenêtre du haut.

export function ProtoShell({ children }: { children: ReactNode }) {
  const dansCadre = useDansCadre();
  return (
    <ParcoursProvider>
      {dansCadre ? <Cadre>{children}</Cadre> : <Lecteur>{children}</Lecteur>}
    </ParcoursProvider>
  );
}

/** Dans l'iframe : l'écran seul, et la page courante remontée au lecteur. */
function Cadre({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    window.parent.postMessage({ type: "proto-route", path: pathname }, window.location.origin);
  }, [pathname]);
  // Repère main : porté par les templates sur le web ; dans l'app, par le cadre (les écrans app n'en ont pas).
  const Racine = usePlateforme() === "app" ? "main" : "div";
  return <Racine className="flex min-h-dvh flex-col">{children}</Racine>;
}

function Lecteur({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { reinitialiser } = useParcours();
  const [vue, setVue] = useState<Vue>("web");
  const [demo, setDemo] = useState(false);
  const [replie, setReplie] = useDockReplie();
  // Page affichée dans le cadre mobile, et adresse de chargement du cadre (fixée, sinon il se rechargerait).
  const [pageCadre, setPageCadre] = useState(pathname);
  const [srcCadre, setSrcCadre] = useState(pathname);
  const vueRef = useRef(vue);
  const cadre = useRef<HTMLIFrameElement>(null);
  const teintes = useTeintesCadre(cadre, vue === "app");
  const echelle = useEchelleAppareil(vue === "app" ? HAUTEUR_IPHONE : HAUTEUR_APPAREIL);
  vueRef.current = vue;

  useEffect(() => {
    const demandee = new URLSearchParams(window.location.search).get("vue");
    if (demandee === "responsive" || demandee === "app") basculer(demandee);
    else if (demandee === "mobile") basculer("responsive");
    function recevoir(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.data?.type !== "proto-route") return;
      setPageCadre(event.data.path);
      // L'adresse de la fenêtre suit l'écran du cadre : un rechargement ou un lien copié retombe dessus.
      // La vue est réécrite depuis l'état du lecteur : l'adresse ne garde pas un ?vue= d'entrée périmé.
      window.history.replaceState(
        window.history.state,
        "",
        event.data.path + parametres({ vue: vueRef.current === "web" ? null : vueRef.current }),
      );
    }
    window.addEventListener("message", recevoir);
    return () => window.removeEventListener("message", recevoir);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- au montage seulement
  }, []);

  function parametres(changes: Record<string, string | null>) {
    const url = new URL(window.location.href);
    for (const [cle, valeur] of Object.entries(changes)) {
      if (valeur === null) url.searchParams.delete(cle);
      else url.searchParams.set(cle, valeur);
    }
    return url.search;
  }

  function basculer(cible: Vue) {
    if (cible === vueRef.current) return;
    if (cible !== "web") {
      // Depuis le web : l'écran courant ; d'un cadre à l'autre : l'écran du cadre. L'app a son propre parcours :
      // l'écran équivalent (ex. « Créer son compte » devient la découverte de l'app).
      const depart = vueRef.current === "web" ? pathname : pageCadre;
      const page = cheminPourVue(depart, cible === "app");
      setSrcCadre(page);
      setPageCadre(page);
      window.history.replaceState(window.history.state, "", page + parametres({ vue: cible }));
    } else {
      // Retour au web sur l'écran où l'on était dans le cadre.
      router.replace(cheminPourVue(pageCadre, false) + parametres({ vue: null }));
    }
    setVue(cible);
  }

  function allerA(path: string) {
    if (vue !== "web") {
      setSrcCadre(path);
      setPageCadre(path);
    } else {
      router.push(path + window.location.search);
    }
  }

  useEffect(() => {
    function touche(event: KeyboardEvent) {
      const cible = event.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName) || cible.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "m" || event.key === "M") {
        const rang = VUES.findIndex((v) => v.id === vueRef.current);
        basculer(VUES[(rang + 1) % VUES.length].id);
      }
      if (event.key === "h" || event.key === "H") setReplie((avant) => !avant);
      // ← et → : écran précédent ou suivant, seulement quand rien n'a le focus dans l'écran (page ou barre) : les
      // flèches restent aux contrôles du proto (boutons radio, carrousels, listes).
      if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && (cible === document.body || cible.closest(".proto-dock"))) {
        const voisin = ecranVoisin(vueRef.current, slugCourant, event.key === "ArrowRight" ? 1 : -1);
        if (voisin) allerA(`${RACINE}/${voisin}`);
      }
    }
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  });

  const courante = vue === "web" ? pathname : pageCadre;
  const slugCourant = courante.replace(`${RACINE}/`, "");

  return (
    <div className="flex min-h-dvh flex-col">

      {vue === "web" ? (
        // La page garde la hauteur de la fenêtre, dock déplié ou replié : le dock flotte par-dessus et ne change plus
        // la taille du proto (retour du 22/10). Touche H pour le replier s'il couvre le bas d'un écran.
        <div className="flex h-dvh flex-col overflow-auto">{children}</div>
      ) : (
        // pb-28 : le dock ne couvre jamais le bas de l'appareil. L'appareil (844 px) est réduit à la hauteur
        // disponible sur une petite fenêtre, sans changer sa largeur d'écran (390 px).
        // App : la coque de l'iPhone déborde de 15 px autour de l'écran, d'où une marge un peu plus large en haut.
        <div className={cn("flex flex-1 justify-center overflow-auto bg-muted px-6 pb-28", vue === "app" ? "pt-8" : "pt-6")}>
          <div
            // zoom (et non scale) : la mise en page est réduite au pixel près, sans jointure entre deux pixels (un
            // filet clair apparaissait sous la barre d'état, mesuré le 22/10) ; l'écran garde ses 390 px.
            style={{ zoom: echelle < 1 ? echelle : undefined }}
            className={cn("h-fit shrink-0", vue === "app" && "proto-iphone")}
          >
            <div
              className={cn(
                "flex w-97.5 flex-col overflow-hidden bg-background",
                vue === "app" ? "proto-iphone-ecran" : "rounded-3xl shadow-lg ring-1 ring-border",
              )}
            >
              {vue === "app" && <BarreEtat teinte={teintes.haut} />}
              <iframe
                ref={cadre}
                key={`${vue}-${srcCadre}`}
                name={vue === "app" ? NOM_CADRE_APP : NOM_CADRE}
                title={vue === "app" ? "Aperçu de l’app mobile, 390 px" : "Aperçu web mobile, 390 px"}
                src={srcCadre}
                // App : 756 px d'écran entre la barre d'état (54) et la barre d'accueil (34), 844 en tout comme un iPhone.
                className={vue === "app" ? "h-189 w-full" : "h-211 w-full"}
              />
              {vue === "app" && <BarreAccueil teinte={teintes.bas} />}
            </div>
            {vue === "app" && (
              <>
                <span aria-hidden className="proto-iphone-bouton top-37.5 h-8" data-cote="gauche" />
                <span aria-hidden className="proto-iphone-bouton top-52.5 h-15.5" data-cote="gauche" />
                <span aria-hidden className="proto-iphone-bouton top-71 h-15.5" data-cote="gauche" />
                <span aria-hidden className="proto-iphone-bouton top-57.5 h-25" data-cote="droite" />
              </>
            )}
          </div>
        </div>
      )}

      <PanneauDemo open={demo} onOpenChange={setDemo} />
      {replie ? (
        <div className="proto-dock">
          <button
            type="button"
            className="proto-picker proto-picker-item proto-dock-ouvrir"
            aria-label="Afficher les outils du proto (touche H)"
            title="Afficher les outils du proto (touche H)"
            onClick={() => setReplie(false)}
          >
            <SlidersHorizontal aria-hidden className="proto-outils-icone" />
          </button>
        </div>
      ) : (
      <div className="proto-dock">
        <Outils
          onReplier={() => setReplie(true)}
          slug={slugCourant}
          onEcran={(slug) => allerA(`${RACINE}/${slug}`)}
          vue={vue}
          onVue={basculer}
          onDemo={() => setDemo(true)}
          onReinitialiser={() => {
            reinitialiser();
            allerA(vue === "app" ? `${RACINE}/natif/decouverte` : lien("inscription"));
          }}
        />
      </div>
      )}
    </div>
  );
}

// Échelle de l'appareil simulé : 844 px de haut, réduit pour tenir entre le haut de page
// (24 px) et la bande du dock (112 px) sur une petite fenêtre (review du 22/10). Jamais agrandi.
const HAUTEUR_APPAREIL = 844;
// App : la coque de l'iPhone ajoute 15 px en haut et en bas, et la marge du haut 8 px de plus.
const HAUTEUR_IPHONE = HAUTEUR_APPAREIL + 2 * 15 + 8;

function suivreFenetre(rappel: () => void) {
  window.addEventListener("resize", rappel);
  return () => window.removeEventListener("resize", rappel);
}

function useEchelleAppareil(hauteur: number) {
  return useSyncExternalStore(
    suivreFenetre,
    // Arrondie pour que les 390 px de l'écran tombent sur un nombre entier de pixels ; le contour du cadre est un
    // ring (sans largeur), pour que l'écran garde 390 px une fois réduit.
    () => Math.round(Math.min(1, Math.max(0.5, (window.innerHeight - 24 - 112) / hauteur)) * 390) / 390,
    () => 1,
  );
}

// Dock replié ou non : préférence de la personne qui regarde, gardée dans son navigateur (localStorage).
const CLE_DOCK = "proto-dock-replie";
const EVENEMENT_DOCK = "proto-dock";

function lireReplie() {
  try {
    return localStorage.getItem(CLE_DOCK) === "1";
  } catch {
    return false;
  }
}

function suivreReplie(rappel: () => void) {
  window.addEventListener(EVENEMENT_DOCK, rappel);
  return () => window.removeEventListener(EVENEMENT_DOCK, rappel);
}

function useDockReplie() {
  const replie = useSyncExternalStore(suivreReplie, lireReplie, () => false);
  const setReplie = useCallback((valeur: boolean | ((avant: boolean) => boolean)) => {
    const suivant = typeof valeur === "function" ? valeur(lireReplie()) : valeur;
    try {
      localStorage.setItem(CLE_DOCK, suivant ? "1" : "0");
    } catch {}
    window.dispatchEvent(new Event(EVENEMENT_DOCK));
  }, []);
  return [replie, setReplie] as const;
}
