"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Cadre des illustrations de l'onboarding (maquette Figma « Redesign », page Onboarding · Web).
// Chaque illustration est dessinée à la taille de l'emplacement Figma (592 × 672) ; le cadre la met à l'échelle
// pour remplir le panneau, centrée, sans la déformer. Le texte alternatif est porté par l'illustration elle-même.

export const LARGEUR = 592;
export const HAUTEUR = 672;

export function CadreIllustration({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [echelle, setEchelle] = useState(1);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entree]) => {
      const { width, height } = entree.contentRect;
      setEchelle(Math.min(width / LARGEUR, height / HAUTEUR));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative size-full overflow-hidden">
      <div
        className="absolute top-1/2 left-1/2"
        style={{ width: LARGEUR, height: HAUTEUR, transform: `translate(-50%, -50%) scale(${echelle})` }}
      >
        {children}
      </div>
    </div>
  );
}
