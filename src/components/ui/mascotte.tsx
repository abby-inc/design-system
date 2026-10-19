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

type MascotteProps = Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
  expression: MascotteExpression;
  color?: MascotteColor;
  /** Hauteur en px ; la largeur suit le cadre. */
  size?: number;
};

/** Mascotte : une seule par écran, aux moments qui comptent (réussite, erreur, écran vide). */
export function Mascotte({ expression, color = "creme", size = 96, alt = "", className, ...props }: MascotteProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={`/illustrations/mascotte/${expression}-${color}.svg`}
      width={Math.round(size * RATIO)}
      height={size}
      alt={alt}
      // Illustration souvent sous la ligne de flottaison (écran vide, liste) : chargée à l'approche.
      loading="lazy"
      decoding="async"
      className={cn("shrink-0", className)}
      {...props}
    />
  );
}
