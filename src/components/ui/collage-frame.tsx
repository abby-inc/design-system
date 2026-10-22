"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Cadre des collages (collage.tsx) : le dessin est composé à 592 × 672, l'emplacement du Figma, et mis à l'échelle
// de son conteneur, centré, sans être rogné ni déformé. Seule partie client des collages : le dessin reste rendu
// côté serveur.

export const COLLAGE_WIDTH = 592;
export const COLLAGE_HEIGHT = 672;

type CollageFrameProps = ComponentProps<"div"> & {
  /** Texte lu par les lecteurs d'écran. Vide : décoratif. */
  alt: string;
  /**
   * Remplit tout son conteneur (panneau d'illustration d'un template) au lieu de garder le ratio 592 × 672 :
   * sans ratio, le cadre ne dépasse jamais le panneau ; le dessin reste mis à l'échelle sans rognage.
   */
  fill?: boolean;
};

export function CollageFrame({ alt, fill = false, className, children, ...props }: CollageFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / COLLAGE_WIDTH, height / COLLAGE_HEIGHT));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      className={cn(
        "relative max-h-full w-full max-w-full overflow-hidden text-illustration-foreground",
        fill ? "h-full" : "aspect-[592/672]",
        className,
      )}
      {...props}
    >
      {/* Masqué jusqu'à la première mesure : pas de dessin à taille réelle qui déborde au chargement. */}
      <div
        aria-hidden
        className={cn("absolute top-1/2 left-1/2", scale === null && "invisible")}
        style={{
          width: COLLAGE_WIDTH,
          height: COLLAGE_HEIGHT,
          transform: `translate(-50%, -50%) scale(${scale ?? 1})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
