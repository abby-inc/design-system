import type { ComponentProps, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const decorativeIconVariants = cva("inline-flex shrink-0 items-center justify-center [&_svg]:shrink-0", {
  variants: {
    tone: {
      neutral: "bg-muted text-foreground",
      primary: "bg-primary text-primary-foreground",
      destructive: "bg-destructive-soft text-destructive",
      highlight: "bg-highlight-subtle text-highlight-soft-foreground",
    },
    // Pastille de 32 · 40 · 48 · 56 px, icône de 20 (sm, md) ou 24 (lg, xl).
    size: {
      sm: "size-8 [&_svg]:icon-lg",
      md: "size-10 [&_svg]:icon-lg",
      lg: "size-12 [&_svg]:icon-xl",
      xl: "size-14 [&_svg]:icon-xl",
    },
    roundness: { default: "", round: "rounded-full" },
  },
  compoundVariants: [
    { roundness: "default", size: "sm", className: "rounded-sm" },
    { roundness: "default", size: ["md", "lg", "xl"], className: "rounded-2xl" },
  ],
  defaultVariants: { tone: "neutral", size: "md", roundness: "default" },
});

type DecorativeIconProps = Omit<ComponentProps<"span">, "children"> & {
  /** Une icône lucide-react ; elle prend la couleur de la tone. */
  icon: ReactNode;
  /** Sur fond gris (Item Muted, Card Soft Neutral), Primary seulement : Neutral et Highlight s'y perdent. */
  tone?: "neutral" | "primary" | "destructive" | "highlight";
  size?: "sm" | "md" | "lg" | "xl";
  roundness?: "default" | "round";
};

/** Icône posée sur une pastille de couleur, décorative : elle illustre, elle ne se clique pas. */
export function DecorativeIcon({ icon, tone, size, roundness, className, ...props }: DecorativeIconProps) {
  return (
    // Décorative : cachée aux lecteurs d'écran, le texte voisin porte le sens.
    <span aria-hidden className={cn(decorativeIconVariants({ tone, size, roundness }), className)} {...props}>
      {icon}
    </span>
  );
}
