import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Trame de fond de la marque : carreaux de 154 × 48, lignes en canvas-border.
 * Se pose débordante derrière un écran (absolute inset-0), clippée par le parent.
 * Ne porte pas de fond : la couleur vient de l'écran, en bg-canvas.
 */
export function BrandGrid({ className, style, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{
        backgroundImage:
          "linear-gradient(to right, var(--color-canvas-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-canvas-border) 1px, transparent 1px)",
        backgroundSize: "154px 48px",
        ...style,
      }}
      {...props}
    />
  );
}
