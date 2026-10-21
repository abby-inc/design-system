import type { ComponentProps } from "react";
import { cva } from "class-variance-authority";
import { ILLUSTRATION_ART, type IllustrationName, type IllustrationRole } from "@/components/ui/illustration-art";
import { cn } from "@/lib/utils";

// Pilote (21/10) : un dessin de Picto ou de Mascotte en SVG dans la page, ses couleurs lues dans les rôles
// illustration-* (tokens.css) au lieu d'un fichier par coloris. À terme, Picto et Mascotte rendent ce composant.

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
  defaultVariants: { color: "cyan" },
});

const ROLE_CLASS: Record<IllustrationRole, string> = {
  fill: "fill-(--illustration-fill)",
  line: "fill-illustration-line",
  detail: "fill-illustration-detail",
  light: "fill-illustration-light",
  fluo: "fill-illustration-fluo",
};

type IllustrationProps = Omit<ComponentProps<"svg">, "width" | "height" | "viewBox" | "color"> & {
  name: IllustrationName;
  color?: "cyan" | "rose" | "creme" | "fluo";
  /** Hauteur en px ; la largeur suit le cadre du dessin. */
  height: number;
  /** Nom lu par les lecteurs d'écran. Vide (défaut) : décorative. */
  alt?: string;
};

export function Illustration({ name, color, height, alt = "", className, ...props }: IllustrationProps) {
  const art = ILLUSTRATION_ART[name];
  const [, , frameWidth, frameHeight] = art.viewBox.split(" ").map(Number);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={art.viewBox}
      width={Math.round((height * frameWidth) / frameHeight)}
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
