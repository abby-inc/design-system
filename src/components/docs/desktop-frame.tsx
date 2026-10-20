"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Écran d'ordinateur (1280 × 720, cadre du Figma) réduit à la largeur de la page de doc, pour les aperçus de
 * templates. La mise en page est calculée à 1280 px (les container queries voient 1280), puis l'écran est mis à
 * l'échelle. translate-z-0 en fait le bloc de référence des éléments fixed (surcouches gardées dans l'écran).
 */
export function DesktopFrame({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / 1280)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full">
      <div
        role="group"
        aria-label={label}
        className="relative overflow-hidden rounded-2xl border border-border"
        style={{ height: 720 * scale }}
      >
        <div
          className="absolute top-0 left-0 flex h-180 w-320 origin-top-left translate-z-0 flex-col overflow-y-auto bg-background"
          style={{ transform: `scale(${scale})` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
