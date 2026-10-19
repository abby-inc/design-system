import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const SIZES = { sm: "size-3", md: "size-4" };

// Cercle de rayon 6 dans 16 : l'arc couvre 294° (comme le Figma), le reste est vide.
const CIRCUMFERENCE = 2 * Math.PI * 6;
const ARC = CIRCUMFERENCE * (294 / 360);

type SpinnerProps = Omit<ComponentProps<"svg">, "children"> & {
  /** sm 12 px · md 16 px (défaut). Dans un Button, la taille d'icône du bouton prend le dessus. */
  size?: "sm" | "md";
  /** Mirrored : tourne dans l'autre sens. */
  type?: "default" | "mirrored";
  /** Texte lu par les lecteurs d'écran. false : décoratif (le parent annonce déjà le chargement, ex. aria-busy). */
  label?: string | false;
};

/** Indicateur de chargement sans durée connue. Couleur : celle du texte du parent. */
export function Spinner({ size = "md", type = "default", label = "Chargement", className, ...props }: SpinnerProps) {
  const svg = (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={cn(
        // spinner-motion : avec « réduire les animations », une pulsation lente remplace la rotation (tokens.css).
        "spinner-motion shrink-0 animate-spin",
        SIZES[size],
        type === "mirrored" && "-scale-x-100",
        className,
      )}
      {...props}
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray={`${ARC} ${CIRCUMFERENCE}`}
      />
    </svg>
  );
  if (label === false) return svg;
  return (
    <span role="status" className="inline-flex">
      {svg}
      <span className="sr-only">{label}</span>
    </span>
  );
}
