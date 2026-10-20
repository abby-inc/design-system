"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BatteryFull, SignalHigh, SlidersHorizontal, Wifi } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { lien, RACINE } from "../_lib/ecrans";
import { cheminPourVue } from "../_lib/natif";
import { ParcoursProvider, useParcours } from "../_lib/parcours";
import { NOM_CADRE, NOM_CADRE_APP, useDansCadre, type Vue } from "../_lib/proto";
import { Outils, VUES } from "./outils";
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
  return <main className="flex min-h-dvh flex-col">{children}</main>;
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
  vueRef.current = vue;

  useEffect(() => {
    const demandee = new URLSearchParams(window.location.search).get("vue");
    if (demandee === "responsive" || demandee === "app") basculer(demandee);
    else if (demandee === "mobile") basculer("responsive");
    function recevoir(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.data?.type !== "proto-route") return;
      setPageCadre(event.data.path);
      // L'adresse de la fenêtre suit l'écran du cadre : un rechargement ou un lien copié retombe dessus.
      window.history.replaceState(window.history.state, "", event.data.path + window.location.search);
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
    }
    document.addEventListener("keydown", touche);
    return () => document.removeEventListener("keydown", touche);
  });

  const courante = vue === "web" ? pathname : pageCadre;
  const slugCourant = courante.replace(`${RACINE}/`, "");

  return (
    <div className="flex min-h-dvh flex-col">

      {vue === "web" ? (
        // Dock déplié : la page défile dans la hauteur de l'écran moins une bande de 80 px réservée au dock, qui ne
        // recouvre donc jamais le bas d'un écran, même au premier affichage.
        <main className={cn("flex flex-col overflow-auto", replie ? "min-h-dvh" : "h-[calc(100dvh-5rem)]")}>{children}</main>
      ) : (
        // pb-28 : le dock ne couvre jamais le bas de l'appareil.
        <div className="flex flex-1 justify-center overflow-auto bg-muted px-6 pt-6 pb-28">
          <div className="relative flex h-fit w-97.5 shrink-0 flex-col overflow-hidden rounded-3xl border border-border bg-background shadow-lg">
            {vue === "app" && (
              // Barre d'état posée par-dessus l'écran, comme sur un téléphone : elle prend la couleur du haut de chaque
              // écran. Les écrans de l'app réservent sa hauteur (zone sûre de 44 px, voir Ecran et NatifAccueil).
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-11 items-center justify-between px-7 text-label-md text-foreground"
              >
                <span>9:41</span>
                <span className="flex items-center gap-1.5 [&_svg]:icon-sm">
                  <SignalHigh />
                  <Wifi />
                  <BatteryFull />
                </span>
              </div>
            )}
            <iframe
              key={`${vue}-${srcCadre}`}
              name={vue === "app" ? NOM_CADRE_APP : NOM_CADRE}
              title={vue === "app" ? "Aperçu de l’app mobile, 390 px" : "Aperçu web mobile, 390 px"}
              src={srcCadre}
              className={vue === "app" ? "h-203 w-full" : "h-211 w-full"}
            />
            {vue === "app" && (
              <div aria-hidden className="flex h-8 items-center justify-center">
                <span className="h-1.5 w-34 rounded-full bg-foreground" />
              </div>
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
