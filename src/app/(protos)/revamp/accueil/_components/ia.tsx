"use client";

import { useId, type ComponentProps } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

// Couleur de l'assistant (retour du 28/10 : « une couleur bien particulière, dégradé »), relevée sur le brouillon
// Claude Design « POC Abby v6 chaud » : étoile pleine à quatre branches, dégradé rose, magenta, lavande. Le DS n'a ni
// couleur IA ni icône IA : composant et couleurs locaux (fond.css), notés dans audit-ds.md.

/** Étoile de l'assistant, pleine, en dégradé. Taille par la classe (icon-sm, icon-md…). */
export function EtoileIA({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("shrink-0", className)}>
      <defs>
        {/* Le long de la diagonale, réglé pour que les pointes prennent les couleurs pleines : rose en bas et à
            gauche, lavande en haut et à droite, magenta au centre. */}
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1="7"
          y1="17"
          x2="17"
          y2="7"
        >
          <stop offset="0" stopColor="var(--proto-ia-debut)" />
          <stop offset="0.5" stopColor="var(--proto-ia-milieu)" />
          <stop offset="1" stopColor="var(--proto-ia-fin)" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M12 1.5c.7 5.9 4.6 9.8 10.5 10.5-5.9.7-9.8 4.6-10.5 10.5-.7-5.9-4.6-9.8-10.5-10.5C7.4 11.3 11.3 7.4 12 1.5Z"
      />
    </svg>
  );
}

/** Bouton d'une action de l'assistant (« Expliquer », « Catégoriser ») : pilule à contour, l'étoile devant, survol au
 * dégradé IA (fond.css). Sans texte (rond, aria-label obligatoire) pour le bouton de l'assistant de la barre du haut. */
export function BoutonIA({
  children,
  className,
  ...props
}: ComponentProps<"button">) {
  // Piste d'animation de l'étoile au survol (fond.css), à comparer : respire, eclat, scintille.
  const etoile = useSearchParams().get("etoile") ?? "respire";
  return (
    <button
      type="button"
      data-etoile={etoile}
      className={cn(
        "proto-bouton-ia inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full text-label-sm text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        children ? "px-3" : "w-8",
        className,
      )}
      {...props}
    >
      <EtoileIA className="icon-sm" />
      {children}
    </button>
  );
}
