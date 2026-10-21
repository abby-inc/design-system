"use client";

import { useSyncExternalStore, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

type StoryProgressProps = Omit<ComponentProps<"div">, "children"> & {
  /** Écran courant, à partir de 1. */
  active: number;
  /** Nombre d'écrans : 3 dans l'onboarding, 5 au plus. */
  count?: number;
  /**
   * Durée d'un écran en ms. Avec une durée, la barre active se remplit de gauche à droite (linear) puis appelle
   * onComplete ; sans durée, elle est pleine d'un coup (le carrousel avance seulement au geste).
   */
  duration?: number;
  /** Met la barre active en pause là où elle en est (appui long, focus dans le carrousel, app en arrière-plan). */
  paused?: boolean;
  /** Fin du remplissage de la barre active : passer à l'écran suivant. Jamais appelé avec « réduire les animations ». */
  onComplete?: () => void;
};

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

/**
 * Barres de progression d'un carrousel façon stories (découverte de l'app) : une barre par écran, pleines jusqu'à
 * l'écran courant, en highlight sur une piste border. Décoratif (aria-hidden) : le carrousel annonce lui-même
 * « écran 2 sur 3 ». Avance automatique : WCAG 2.2.2 demande une pause (paused) et aucun défilement avec
 * « réduire les animations » : la barre active y est pleine d'un coup et onComplete n'est pas appelé.
 */
export function StoryProgress({
  active,
  count = 3,
  duration,
  paused = false,
  onComplete,
  className,
  ...props
}: StoryProgressProps) {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  const animated = duration !== undefined && !reduced;

  return (
    <div aria-hidden className={cn("flex gap-1", className)} {...props}>
      {Array.from({ length: count }, (_, i) => {
        const rank = i + 1;
        return (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-border">
            {(rank < active || (rank === active && !animated)) && <span className="block size-full bg-highlight" />}
            {rank === active && animated && (
              <span
                // key : la barre repart de zéro à chaque changement d'écran.
                key={active}
                className="story-motion block size-full origin-left bg-highlight"
                style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? "paused" : "running" }}
                onAnimationEnd={onComplete}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
