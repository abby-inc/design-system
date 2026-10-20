import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Mascotte Abby du Figma (page Illustrations, dessins Buzzman), exportée en SVG dans public/illustrations/mascotte/.
export const MASCOTTE_EXPRESSIONS = [
  "souriant",
  "content",
  "fier",
  "clin-doeil",
  "curieux",
  "surpris",
  "inquiet",
  "agace",
  "ko",
  "endormi",
] as const;
export type MascotteExpression = (typeof MASCOTTE_EXPRESSIONS)[number];

/** Crème ou Rose. */
export const MASCOTTE_COLORS = ["creme", "rose"] as const;
export type MascotteColor = (typeof MASCOTTE_COLORS)[number];

/** Cadre du Figma : 262 × 161. */
const RATIO = 262 / 161;

/**
 * Échelle nommée (décision du 20/10, onboarding) : hauteur en px. sm dans une ligne ou un résultat de recherche,
 * md dans un état vide, lg sur un écran de réussite, xl dans un panneau, hero en grand visuel d'écran
 * (651 px de large : ordinateur seulement).
 */
export const MASCOTTE_SIZES = { sm: 64, md: 96, lg: 128, xl: 160, hero: 400 } as const;
export type MascotteSize = keyof typeof MASCOTTE_SIZES;

type MascotteProps = Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
  expression: MascotteExpression;
  color?: MascotteColor;
  /** Taille de l'échelle (sm à hero) ou hauteur en px ; la largeur suit le cadre. */
  size?: MascotteSize | number;
};

/** Mascotte : une seule par écran, aux moments qui comptent (réussite, erreur, écran vide). */
export function Mascotte({ expression, color = "creme", size = "md", alt = "", className, ...props }: MascotteProps) {
  const height = typeof size === "number" ? size : MASCOTTE_SIZES[size];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={`/illustrations/mascotte/${expression}-${color}.svg`}
      width={Math.round(height * RATIO)}
      height={height}
      alt={alt}
      // Illustration souvent sous la ligne de flottaison (écran vide, liste) : chargée à l'approche.
      loading="lazy"
      decoding="async"
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}
