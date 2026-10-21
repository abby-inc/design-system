import { Illustration, type IllustrationProps } from "@/components/ui/illustration";
import { MASCOTTE_ART } from "@/components/ui/mascotte-art";

// Mascotte Abby du Figma (page Illustrations, dessins Buzzman), dessinée en code (mascotte-art.ts) : ses couleurs
// suivent les rôles illustration-*.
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

type MascotteProps = Omit<IllustrationProps, "art" | "color" | "width" | "height" | "alt"> & {
  expression: MascotteExpression;
  color?: MascotteColor;
  /** Taille de l'échelle (sm à hero) ou hauteur en px ; la largeur suit le cadre. */
  size?: MascotteSize | number;
  /** Nom lu par les lecteurs d'écran. Vide (défaut) : décorative. */
  alt?: string;
};

/** Mascotte : une seule par écran, aux moments qui comptent (réussite, erreur, écran vide). */
export function Mascotte({ expression, color = "creme", size = "md", alt = "", className, ...props }: MascotteProps) {
  const height = typeof size === "number" ? size : MASCOTTE_SIZES[size];
  return (
    <Illustration
      art={MASCOTTE_ART[expression]}
      color={color}
      width={Math.round(height * RATIO)}
      height={height}
      alt={alt}
      className={className}
      {...props}
    />
  );
}
