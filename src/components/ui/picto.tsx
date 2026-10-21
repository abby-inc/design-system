import { Illustration, type IllustrationProps } from "@/components/ui/illustration";
import { PICTO_ART } from "@/components/ui/picto-art";

// Pictos du Figma (page Illustrations, dessins Buzzman), dessinés en code (picto-art.ts) : leurs couleurs suivent
// les rôles illustration-*.
export const PICTOS = [
  "calendar",
  "folder",
  "thumbs-up",
  "phone",
  "arrow",
  "pin",
  "message",
  "bell",
  "mail",
  "chart",
  "signal",
] as const;
export type PictoName = (typeof PICTOS)[number];

/** Cyan et Rose sur fond clair, Crème sur fond foncé, Fluo pour un accent rare. */
export const PICTO_COLORS = ["cyan", "rose", "creme", "fluo"] as const;
export type PictoColor = (typeof PICTO_COLORS)[number];

/**
 * Échelle nommée (décision du 20/10, onboarding) : côté en px, mêmes pas que la Mascotte jusqu'à xl.
 * sm et md dans un état vide, lg et xl dans un panneau ou un écran d'attente, hero en grand visuel d'écran.
 */
export const PICTO_SIZES = { sm: 64, md: 96, lg: 128, xl: 160, hero: 200 } as const;
export type PictoSize = keyof typeof PICTO_SIZES;

type PictoProps = Omit<IllustrationProps, "art" | "color" | "width" | "height" | "alt"> & {
  name: PictoName;
  color?: PictoColor;
  /** Taille de l'échelle (sm à hero) ou côté en px : cadre carré, le dessin suit. */
  size?: PictoSize | number;
  /** Nom lu par les lecteurs d'écran. Vide (défaut) : décoratif. */
  alt?: string;
};

/** Picto : illustre un état ou un sujet (bloc vide, écran d'attente). Jamais à la place d'une icône d'interface. */
export function Picto({ name, color = "cyan", size = "md", alt = "", className, ...props }: PictoProps) {
  const side = typeof size === "number" ? size : PICTO_SIZES[size];
  return <Illustration art={PICTO_ART[name]} color={color} width={side} height={side} alt={alt} className={className} {...props} />;
}
