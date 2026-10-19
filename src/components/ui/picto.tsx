import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Pictos du Figma (page Illustrations, dessins Buzzman), exportés en SVG dans public/illustrations/picto/.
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

type PictoProps = Omit<ComponentProps<"img">, "src" | "width" | "height"> & {
  name: PictoName;
  color?: PictoColor;
  /** Côté en px : cadre carré, le dessin suit. */
  size?: number;
};

/** Picto : illustre un état ou un sujet (bloc vide, écran d'attente). Jamais à la place d'une icône d'interface. */
export function Picto({ name, color = "cyan", size = 96, alt = "", className, ...props }: PictoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG statique
    <img
      src={`/illustrations/picto/${name}-${color}.svg`}
      width={size}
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
