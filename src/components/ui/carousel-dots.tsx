import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type CarouselDotsProps = Omit<ComponentProps<"div">, "children"> & {
  /** Écran courant, à partir de 1. */
  active: number;
  /** Nombre d'écrans : 3 dans le Figma, 5 au plus (au-delà → Pagination). */
  count?: number;
};

/**
 * Points de pagination d'un carrousel court (accueil app, onboarding visuel). Non cliquable : suit le balayage.
 * Décoratif par défaut (aria-hidden) : le carrousel annonce lui-même « 2 sur 3 ».
 */
export function CarouselDots({ active, count = 3, className, ...props }: CarouselDotsProps) {
  return (
    <div aria-hidden className={cn("flex h-4 items-center gap-2", className)} {...props}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-2 rounded-full transition-[width,background-color] duration-normal ease-out",
            i + 1 === active ? "w-6 bg-primary" : "w-2 bg-border",
          )}
        />
      ))}
    </div>
  );
}
