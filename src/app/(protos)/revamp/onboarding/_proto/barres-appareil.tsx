"use client";

import { useEffect, useState, type RefObject } from "react";
import { BatteryFull, SignalHigh, Wifi } from "lucide-react";

// Barres du téléphone simulé (vue App) : barre d'état en haut, barre d'accueil en bas, HORS de l'écran (l'iframe
// est entre les deux), comme les zones sûres d'un vrai téléphone. Chacune prend la couleur du bord de l'écran
// qu'elle touche, surcouches comprises (voile d'une feuille, Modal Stack) : on lit, quatre fois par seconde, les
// fonds empilés sous le bord de la page affichée dans le cadre et on les compose.

type Teinte = { fond: string; texte: string };
const PAR_DEFAUT: Teinte = { fond: "transparent", texte: "currentColor" };

function lireTeinte(doc: Document, x: number, y: number, peintre: CanvasRenderingContext2D): Teinte {
  const couches = doc.elementsFromPoint(x, y);
  peintre.globalCompositeOperation = "source-over";
  peintre.fillStyle = getComputedStyle(doc.body).backgroundColor || "#fff";
  peintre.fillRect(0, 0, 1, 1);
  // Du fond vers le dessus : le canvas compose les couleurs semi-transparentes (voile) comme le navigateur.
  for (const el of [...couches].reverse()) {
    const fond = getComputedStyle(el).backgroundColor;
    if (!fond || fond === "transparent" || fond === "rgba(0, 0, 0, 0)") continue;
    peintre.fillStyle = fond;
    peintre.fillRect(0, 0, 1, 1);
  }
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
    const minuteur = setInterval(() => {
      const doc = cadre.current?.contentDocument;
      const vue = cadre.current?.contentWindow;
      if (!doc?.body || !vue) return;
      const x = vue.innerWidth / 2;
      const haut = lireTeinte(doc, x, 1, peintre);
      const bas = lireTeinte(doc, x, vue.innerHeight - 2, peintre);
      setTeintes((avant) =>
        avant.haut.fond === haut.fond && avant.bas.fond === bas.fond && avant.haut.texte === haut.texte && avant.bas.texte === bas.texte
          ? avant
          : { haut, bas },
      );
    }, 250);
    return () => clearInterval(minuteur);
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
