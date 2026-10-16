import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { focusRing } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

/*
 * Inspiré de shadcn/ui : une ligne en parties à assembler (ItemMedia, ItemContent, ItemActions).
 * Le rôle de la ligne vient de ce qu'on y pose, comme dans le Figma :
 * - statique : une simple ligne d'information (div) ;
 * - navigation : asChild avec un lien ou un bouton, chevron en ItemActions ;
 * - choix : asChild avec un <label> qui contient un Radio ou une Checkbox. La ligne passe en
 *   « Selected » (bordure primary) dès que son contrôle est coché : les deux signaux ne peuvent pas se contredire.
 * Toutes les parties sont des <span> : elles restent valides dans un <label>, un <a> ou un <button>.
 */
const itemVariants = cva(
  "group/item flex w-full min-w-0 items-center gap-4 rounded-2xl p-4 text-left text-foreground",
  {
    variants: {
      variant: {
        default: "bg-background",
        outline: "bg-background inset-ring inset-ring-border",
        muted: "bg-muted",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

// Ligne cliquable (asChild) : survol, appui, focus, désactivé, choix coché.
const interactive = cn(
  "pressable-subtle cursor-pointer",
  // Pas d'appui sur une ligne de choix désactivée (pressable-subtle ne voit que :disabled et aria-disabled).
  "has-[input:disabled]:active:scale-none",
  // Désactivé : bouton natif, aria-disabled (lien) ou contrôle désactivé dans un label.
  "disabled:cursor-not-allowed disabled:opacity-disabled aria-disabled:cursor-not-allowed aria-disabled:opacity-disabled",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-disabled",
  // L'opacité est portée par la ligne, pas une seconde fois par le Radio ou la Checkbox.
  "**:has-[>input:disabled]:opacity-100!",
  // Focus : le halo entoure toute la ligne, qu'elle ait le focus elle-même (lien, bouton) ou par son contrôle (label).
  focusRing,
  "has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring",
  "has-[input:focus-visible]:not-has-[input:checked]:inset-ring-focus-border",
  // Un seul halo : celui du contrôle (Radio, Checkbox) s'efface au profit de celui de la ligne.
  "[&_input:focus-visible+span]:ring-0!",
  // Choisie (contrôle coché) : bordure primary de 1 px.
  "has-[input:checked]:inset-ring has-[input:checked]:inset-ring-primary",
);

// Fond au survol (hover: ne s'applique qu'aux appareils qui survolent), et fond de la ligne choisie, par
// variante (comme le Figma). Classes écrites en entier pour que Tailwind les trouve.
const interactiveByVariant = {
  default:
    "hover:not-disabled:not-aria-disabled:not-has-[input:disabled]:bg-card-hover has-[input:checked]:bg-card-hover",
  outline: "hover:not-disabled:not-aria-disabled:not-has-[input:disabled]:bg-card-hover",
  muted:
    "hover:not-disabled:not-aria-disabled:not-has-[input:disabled]:bg-muted-hover has-[input:checked]:bg-muted-hover",
} as const;

type ItemProps = ComponentProps<"div"> & {
  /** default : dans une liste ouverte. outline : ligne seule ou choix. muted : sur fond blanc chargé. */
  variant?: "default" | "outline" | "muted";
  /**
   * Rend l'enfant à la place du div : un lien ou un bouton (navigation), un <label> (choix).
   * La ligne devient alors cliquable : survol, appui, halo de focus.
   */
  asChild?: boolean;
};

/** Une ligne de liste : pour aller quelque part, ou pour choisir. */
export function Item({ variant = "default", asChild = false, className, ...props }: ItemProps) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-slot="item"
      className={cn(itemVariants({ variant }), asChild && [interactive, interactiveByVariant[variant]], className)}
      {...props}
    />
  );
}

/** Emplacement de gauche : Decorative Icon, Radio, Checkbox, Spinner, icône. */
export function ItemMedia({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-media"
      className={cn("flex shrink-0 items-center justify-center gap-4", className)}
      {...props}
    />
  );
}

/** Contenu : ItemTitle, ItemDescription, et du contenu libre. Prend toute la place restante. */
export function ItemContent({ className, ...props }: ComponentProps<"span">) {
  return (
    <span data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col gap-1", className)} {...props} />
  );
}

/** Titre de la ligne, court et sans point final. */
export function ItemTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-title"
      className={cn("text-label-md break-words text-foreground", className)}
      {...props}
    />
  );
}

/** Détail facultatif sous le titre, en texte secondaire. */
export function ItemDescription({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-description"
      className={cn("text-body-sm break-words text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Emplacement de droite : chevron, Radio, Badge, Button, texte court (il ne rétrécit pas). */
export function ItemActions({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-actions"
      className={cn("flex shrink-0 items-center gap-4 [&>svg]:icon-xl", className)}
      {...props}
    />
  );
}

/** Pile de lignes espacées de 8 px. Pour une liste, la rendre en <ul> (asChild) ; pour un choix, utiliser RadioGroup. */
export function ItemGroup({ asChild = false, className, ...props }: ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div";
  return <Comp data-slot="item-group" className={cn("flex flex-col gap-2", className)} {...props} />;
}
