"use client";

import { useEffect, useState, type RefObject } from "react";
import { BatteryFull, SignalHigh, Wifi } from "lucide-react";

// Barres du téléphone simulé (vue App) : barre d'état en haut, barre d'accueil en bas, HORS de l'écran (l'iframe
// est entre les deux), comme les zones sûres d'un vrai téléphone. Chacune prend la couleur du bord de l'écran
// qu'elle touche, surcouches comprises (voile d'une feuille, Modal Stack) : on lit, quatre fois par seconde, les
// fonds empilés sous le bord de la page affichée dans le cadre et on les compose.

type Teinte = { fond: string; texte: string };
const PAR_DEFAUT: Teinte = { fond: "transparent", texte: "currentColor" };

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
  peintre.globalAlpha = 1;
  peintre.globalCompositeOperation = "source-over";
  peintre.fillStyle = "#ffffff";
  peintre.fillRect(0, 0, 1, 1);
  if (fondPage) {
    peintre.fillStyle = fondPage;
    peintre.fillRect(0, 0, 1, 1);
  }
  // Du fond vers le dessus : chaque couche (voiles compris, autant qu'il y en a d'ouverts) est composée avec sa
  // couleur et son opacité rendue, comme le navigateur. Une surcouche ouverte sous une autre est en
  // pointer-events: none (Radix) et échapperait à elementsFromPoint : on les rend toutes repérables le temps de la
  // mesure, sans repeindre (ajout et retrait dans le même tour).
  const repere = doc.createElement("style");
  repere.textContent = "* { pointer-events: auto !important; }";
  doc.head.append(repere);
  const couches = doc.elementsFromPoint(x, y);
  repere.remove();
  for (const el of [...couches].reverse()) {
    if (el === doc.documentElement || el === doc.body) continue;
    const fond = vue.getComputedStyle(el).backgroundColor;
    if (transparent(fond)) continue;
    peintre.globalAlpha = opaciteRendue(el, vue);
    peintre.fillStyle = fond;
    peintre.fillRect(0, 0, 1, 1);
  }
  peintre.globalAlpha = 1;
  const [r, g, b] = peintre.getImageData(0, 0, 1, 1).data;
  const clair = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  return { fond: `rgb(${r} ${g} ${b})`, texte: clair ? "#1c2943" : "#ffffff" };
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
        avant.haut.fond === haut.fond && avant.bas.fond === bas.fond && avant.haut.texte === haut.texte && avant.bas.texte === bas.texte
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
      const anime = !!doc?.getAnimations?.().some((a) => a.playState === "running");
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

export function BarreEtat({ teinte }: { teinte: Teinte }) {
  return (
    <div
      aria-hidden
      className="flex h-11 shrink-0 items-center justify-between px-7 text-label-md"
      style={{ background: teinte.fond, color: teinte.texte }}
    >
      <span>9:41</span>
      <span className="flex items-center gap-1.5 [&_svg]:icon-sm">
        <SignalHigh />
        <Wifi />
        <BatteryFull />
      </span>
    </div>
  );
}

export function BarreAccueil({ teinte }: { teinte: Teinte }) {
  return (
    <div aria-hidden className="flex h-8 shrink-0 items-center justify-center" style={{ background: teinte.fond }}>
      <span className="h-1.5 w-34 rounded-full" style={{ background: teinte.texte }} />
    </div>
  );
}
