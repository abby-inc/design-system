import type { ComponentProps } from "react";
import { cva } from "class-variance-authority";
import type { IllustrationArt, IllustrationRole } from "@/components/ui/illustration-art";
import { cn } from "@/lib/utils";

// Socle de Picto et Mascotte : un dessin en SVG dans la page, ses couleurs lues dans les rôles illustration-*
// (tokens.css), un seul jeu de tracés pour tous les coloris. Les dessins gardent leurs couleurs en sombre
// (décision du 21/10, « autocollant ») : leur halo les détache du fond.

export const ILLUSTRATION_COLORS = ["cyan", "rose", "creme", "fluo"] as const;
export type IllustrationColor = (typeof ILLUSTRATION_COLORS)[number];

/** Le coloris remplit --illustration-fill, que les tracés fill lisent. */
const illustrationVariants = cva("max-w-none shrink-0", {
  variants: {
    color: {
      cyan: "[--illustration-fill:var(--color-illustration-cyan)]",
      rose: "[--illustration-fill:var(--color-illustration-rose)]",
      creme: "[--illustration-fill:var(--color-illustration-creme)]",
      fluo: "[--illustration-fill:var(--color-illustration-fluo)]",
    },
  },
});

const ROLE_CLASS: Record<IllustrationRole, string> = {
  fill: "fill-(--illustration-fill)",
  line: "fill-illustration-line",
  detail: "fill-illustration-detail",
  light: "fill-illustration-light",
  fluo: "fill-illustration-fluo",
};

export type IllustrationProps = Omit<ComponentProps<"svg">, "width" | "height" | "viewBox" | "color"> & {
  art: IllustrationArt;
  color: IllustrationColor;
  width: number;
  height: number;
  /** Nom lu par les lecteurs d'écran. Vide : décorative. */
  alt: string;
};

export function Illustration({ art, color, width, height, alt, className, ...props }: IllustrationProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={art.viewBox}
      width={width}
      height={height}
      fill="none"
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      className={cn(illustrationVariants({ color }), className)}
      {...props}
    >
      {art.paths.map((path, index) => (
        <path key={index} d={path.d} className={ROLE_CLASS[path.role]} />
      ))}
    </svg>
  );
}
