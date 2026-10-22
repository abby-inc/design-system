"use client";

import { useEffect, useState, type RefObject } from "react";

// Barres du téléphone simulé (vue App) : barre d'état en haut, barre d'accueil en bas, HORS de l'écran (l'iframe
// est entre les deux), comme les zones sûres d'un vrai téléphone. Chacune prend la couleur du bord de l'écran
// qu'elle touche, surcouches comprises (voile d'une feuille, Modal Stack) : on lit les fonds empilés sous le bord de
// la page affichée dans le cadre, et la barre les empile à son tour en CSS. Le navigateur les compose donc comme
// l'écran : une couleur calculée à part sortait de quelques tons (voile rgba 0,4 rendu 173 par Chrome contre 164 au
// calcul, mesuré le 22/10).

/** Une couche à empiler : sa couleur de fond et l'opacité rendue de son élément. */
type Couche = { couleur: string; opacite: number };
/**
 * fond : la couleur de la page ; couches : les fonds au-dessus, du dessous vers le dessus, rendus en éléments
 * empilés ; uni : teinte approchée (choix du texte) ; texte.
 */
type Teinte = { fond: string; couches: Couche[]; uni: string; texte: string };
const PAR_DEFAUT: Teinte = { fond: "transparent", couches: [], uni: "transparent", texte: "currentColor" };
const cle = (t: Teinte) => t.fond + t.texte + t.couches.map((c) => c.couleur + c.opacite).join();

const transparent = (couleur: string) => !couleur || couleur === "transparent" || couleur === "rgba(0, 0, 0, 0)";

/** Opacité réellement appliquée à un élément : la sienne multipliée par celles de ses parents (fondus en cours). */
function opaciteRendue(el: Element, vue: Window) {
  let opacite = 1;
  for (let n: Element | null = el; n; n = n.parentElement) opacite *= Number(vue.getComputedStyle(n).opacity) || 0;
  return opacite;
}

function lireTeinte(doc: Document, vue: Window, x: number, y: number, peintre: CanvasRenderingContext2D): Teinte {
  // Fond de départ : celui de la page (html, puis body), blanc sinon, comme le navigateur. Jamais un noir
  // transparent : sous deux voiles empilés, la teinte sortirait trop sombre (retour de Romain, 22/10).
  const fondPage = [doc.documentElement, doc.body].map((n) => vue.getComputedStyle(n).backgroundColor).find((c) => !transparent(c));
  const blancCadre = vue.getComputedStyle(doc.documentElement).getPropertyValue("--white").trim() || "#ffffff";
  const base = fondPage ?? blancCadre;
  const empile: Couche[] = [];
  peintre.globalAlpha = 1;
  peintre.globalCompositeOperation = "source-over";
  peintre.fillStyle = blancCadre;
  peintre.fillRect(0, 0, 1, 1);
  peintre.fillStyle = base;
  peintre.fillRect(0, 0, 1, 1);
  // Du fond vers le dessus : chaque couche (voiles compris, autant qu'il y en a d'ouverts) est composée avec sa
  // couleur et son opacité rendue, comme le navigateur. Une surcouche ouverte sous une autre est en
  // pointer-events: none (Radix) et échapperait à elementsFromPoint : on les rend toutes repérables le temps de la
  // mesure, sans repeindre (ajout et retrait dans le même tour).
  // Seulement quand une surcouche est ouverte : sinon rien n'est en pointer-events: none, et la feuille ajoutée
  // forcerait un recalcul de style complet à chaque mesure.
  const surcouche = doc.querySelector('[role="dialog"], [role="alertdialog"]');
  const repere = surcouche ? doc.createElement("style") : null;
  if (repere) {
    repere.textContent = "* { pointer-events: auto !important; }";
    doc.head.append(repere);
  }
  const couches = doc.elementsFromPoint(x, y);
  repere?.remove();
  for (const el of [...couches].reverse()) {
    if (el === doc.documentElement || el === doc.body) continue;
    const fond = vue.getComputedStyle(el).backgroundColor;
    if (transparent(fond)) continue;
    const opacite = opaciteRendue(el, vue);
    empile.push({ couleur: fond, opacite });
    peintre.globalAlpha = opacite;
    peintre.fillStyle = fond;
    peintre.fillRect(0, 0, 1, 1);
  }
  peintre.globalAlpha = 1;
  const [r, g, b] = peintre.getImageData(0, 0, 1, 1).data;
  const clair = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  // Texte des barres : le marine et le blanc des tokens du cadre (fixes, quel que soit le thème : ils contrastent
  // avec la teinte mesurée, pas avec le thème).
  const racine = vue.getComputedStyle(doc.documentElement);
  const sombre = racine.getPropertyValue("--marine-800").trim() || "#1c2943";
  const blanc = racine.getPropertyValue("--white").trim() || "#ffffff";
  return { fond: base, couches: empile, uni: `rgb(${r} ${g} ${b})`, texte: clair ? sombre : blanc };
}

export function useTeintesCadre(cadre: RefObject<HTMLIFrameElement | null>, actif: boolean) {
  const [teintes, setTeintes] = useState<{ haut: Teinte; bas: Teinte }>({ haut: PAR_DEFAUT, bas: PAR_DEFAUT });

  useEffect(() => {
    if (!actif) return;
    const toile = document.createElement("canvas");
    toile.width = toile.height = 1;
    const peintre = toile.getContext("2d", { willReadFrequently: true });
    if (!peintre) return;
    // Mesure image par image tant qu'une animation tourne dans l'écran (fondu du voile, glissement d'une feuille) :
    // la couleur des barres suit le mouvement, aux mêmes durées et courbes que le DS. Au repos, une mesure tous les
    // 250 ms, et tout de suite après un changement du DOM (ouverture d'une surcouche). Avec « réduire les
    // animations », les fondus du DS durent 150 ms et la couleur suit sans délai.
    let image = 0;
    let derniere = 0;
    let change = true;
    let observe: MutationObserver | null = null;
    let docObserve: Document | null = null;

    function mesurer() {
      const doc = cadre.current?.contentDocument;
      const vue = cadre.current?.contentWindow;
      if (!doc?.body || !vue) return;
      // Mesure au bord (2 px) : on lit les surfaces (page, voiles, feuilles), jamais les boutons qui glissent sous le
      // centre pendant l'animation et feraient clignoter la barre.
      const x = 2;
      const haut = lireTeinte(doc, vue, x, 1, peintre!);
      const bas = lireTeinte(doc, vue, x, vue.innerHeight - 1, peintre!);
      setTeintes((avant) =>
        cle(avant.haut) === cle(haut) && cle(avant.bas) === cle(bas)
          ? avant
          : { haut, bas },
      );
    }

    function boucle(temps: number) {
      const doc = cadre.current?.contentDocument ?? null;
      // Nouveau document dans le cadre (navigation) : on observe ses changements.
      if (doc && doc !== docObserve && doc.body) {
        observe?.disconnect();
        observe = new MutationObserver(() => (change = true));
        observe.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "class", "style"] });
        docObserve = doc;
        change = true;
      }
      // Animations finies seulement (fondus, glissements) : une boucle infinie (Billy qui flotte) ne compte pas, sinon
      // on mesurerait à chaque image tant que l'écran l'affiche.
      const anime = !!doc
        ?.getAnimations?.()
        .some((a) => {
          if (a.playState !== "running" || a.effect?.getTiming().iterations === Infinity) return false;
          // Le remplissage des stories (5 s) ne touche pas les bords de l'écran : inutile de mesurer à chaque image.
          const cible = (a.effect as KeyframeEffect | null)?.target as Element | null;
          return !cible?.closest(".story-motion, [data-slot=story-progress]");
        });
      if (anime || change || temps - derniere > 250) {
        change = false;
        derniere = temps;
        mesurer();
      }
      image = requestAnimationFrame(boucle);
    }
    image = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(image);
      observe?.disconnect();
    };
  }, [cadre, actif]);

  return teintes;
}

/** Les couches de l'écran, empilées comme dans l'iframe : le navigateur les compose de la même façon. */
function Couches({ teinte }: { teinte: Teinte }) {
  return (teinte.couches ?? []).map((c, i) => (
    <span key={i} className="absolute inset-0" style={{ backgroundColor: c.couleur, opacity: c.opacite }} />
  ));
}

// Pictos de la barre d'état d'iOS (réseau, Wi-Fi, batterie) : absents de lucide, dessinés ici à la manière d'iOS.
// Chrome du proto, pas un composant du DS.
function Reseau() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
      <rect x="0" y="7.5" width="3" height="4.5" rx="1" />
      <rect x="5" y="5" width="3" height="7" rx="1" />
      <rect x="10" y="2.5" width="3" height="9.5" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  );
}

function WiFi() {
  return (
    <svg width="16" height="12" viewBox="-0.5 -0.5 17 12" fill="currentColor">
      <path d="M8 11 5.88 8.88a3 3 0 0 1 4.24 0Z" />
      <path d="M4.46 7.46a5 5 0 0 1 7.08 0l1.55-1.55a7.2 7.2 0 0 0-10.18 0Z" />
      <path d="M1.5 4.5a9.2 9.2 0 0 1 13 0l1.56-1.56a11.4 11.4 0 0 0-16.12 0Z" />
    </svg>
  );
}

function Batterie() {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" fill="currentColor">
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.35" />
      <rect x="2" y="2" width="20" height="9" rx="2" />
      <rect x="24.5" y="4.5" width="1.5" height="4" rx="0.75" opacity="0.4" />
    </svg>
  );
}

/** Barre d'état de l'iPhone 15 (54 px) : heure à gauche, Dynamic Island au centre, réseau, Wi-Fi et batterie à droite. */
export function BarreEtat({ teinte }: { teinte: Teinte }) {
  return (
    <div
      aria-hidden
      className="relative grid h-13.5 shrink-0 grid-cols-[1fr_7.875rem_1fr] items-center pt-1 text-label-lg"
      style={{ backgroundColor: teinte.fond, color: teinte.texte }}
    >
      <Couches teinte={teinte} />
      <span className="relative justify-self-center tabular-nums">9:41</span>
      {/* Dynamic Island : toujours noire, comme le verre de la coque. */}
      <span className="relative h-9.25 w-full self-start rounded-full bg-[var(--iphone-verre,black)]" style={{ marginTop: 7 }} />
      <span className="relative flex items-center gap-1.5 justify-self-center">
        <Reseau />
        <WiFi />
        <Batterie />
      </span>
    </div>
  );
}

export function BarreAccueil({ teinte }: { teinte: Teinte }) {
  return (
    <div
      aria-hidden
      className="relative flex h-8.5 shrink-0 items-center justify-center"
      style={{ backgroundColor: teinte.fond }}
    >
      <Couches teinte={teinte} />
      <span className="relative h-1.5 w-34 rounded-full" style={{ background: teinte.texte }} />
    </div>
  );
}
