import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { focusRing, focusWithinChoice, focusWithinChoiceCard } from "@/components/ui/focus";
import { Separator } from "@/components/ui/separator";
import { cn, frTypo } from "@/lib/utils";

/*
 * Inspiré de shadcn/ui : une ligne en parties à assembler (ItemMedia, ItemContent, ItemActions).
 * Le rôle de la ligne vient de ce qu'on y pose, comme dans le Figma :
 * - statique : une simple ligne d'information (div) ;
 * - navigation : asChild avec un lien ou un bouton, chevron en ItemActions ;
 * - choix : asChild avec un <label> qui contient un Radio ou une Checkbox. La ligne passe en
 *   « Selected » (bordure primary) dès que son contrôle est coché : les deux signaux ne peuvent pas se contredire.
 * Toutes les parties sont des <span> : elles restent valides dans un <label>, un <a> ou un <button>.
 * Alignement en haut par défaut (décision du 19/10) : sur un titre de plusieurs lignes, média et actions restent face
 * à la première ligne. align="center" (option ajoutée le 23/10) : pour une ligne de navigation avec une grande icône
 * (Decorative Icon) et un chevron, tout se centre en hauteur. ItemMedia et ItemActions font au moins 18 px (une ligne de titre) : un Radio ou une Checkbox
 * de 16 px s'y centre sur cette ligne.
 */
const itemVariants = cva(
  "group/item flex w-full min-w-0 gap-4 rounded-2xl p-4 text-left text-foreground",
  {
    variants: {
      variant: {
        default: "bg-background",
        outline: "bg-background inset-ring inset-ring-border",
        muted: "bg-muted",
      },
      align: { start: "items-start", center: "items-center" },
    },
    defaultVariants: { variant: "default", align: "start" },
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
  focusWithinChoice,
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
   * start (défaut) : média et actions face à la première ligne du titre (choix, titre long).
   * center : tout centré en hauteur (navigation avec Decorative Icon et chevron).
   */
  align?: "start" | "center";
  /**
   * Rend l'enfant à la place du div : un lien ou un bouton (navigation), un <label> (choix).
   * La ligne devient alors cliquable : survol, appui, halo de focus.
   */
  asChild?: boolean;
};

/** Une ligne de liste : pour aller quelque part, ou pour choisir. */
export function Item({ variant = "default", align = "start", asChild = false, className, ...props }: ItemProps) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-slot="item"
      className={cn(itemVariants({ variant, align }), asChild && [interactive, interactiveByVariant[variant]], className)}
      {...props}
    />
  );
}

/** Emplacement de gauche : Decorative Icon, Radio, Checkbox, Spinner, icône. */
export function ItemMedia({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-media"
      className={cn("flex min-h-4.5 shrink-0 items-center justify-center gap-4", className)}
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
export function ItemTitle({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span data-slot="item-title" className={cn("text-label-md break-words text-foreground", className)} {...props}>
      {frTypo(children)}
    </span>
  );
}

/** Détail facultatif sous le titre, en texte secondaire. */
export function ItemDescription({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-description"
      className={cn("text-body-sm break-words text-muted-foreground", className)}
      {...props}
    >
      {frTypo(children)}
    </span>
  );
}

/** Emplacement de droite : chevron, Radio, Badge, Button, texte court (il ne rétrécit pas). */
export function ItemActions({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-actions"
      className={cn("flex min-h-4.5 shrink-0 items-center gap-4 [&>svg]:icon-xl", className)}
      {...props}
    />
  );
}

/*
 * Choix qui révèle un contenu (ex. greffe sous RCS) : un <label> ne peut pas contenir un second champ, donc
 * la carte (ItemChoice, un div) porte la bordure et les états, la ligne (ItemChoiceRow, le <label>) reste
 * cliquable sur toute sa surface, et le contenu (ItemReveal) s'ouvre dessous, dans la même carte.
 * Les états ne regardent que le contrôle de la ligne (>label input) : le champ révélé garde son propre focus.
 * Pas d'appui (pressable) : :active remonterait depuis le champ révélé et ferait bouger toute la carte.
 */
// Survol limité aux appareils qui survolent (comme hover: dans Item) : après un tap, pas de fond qui reste.
const choiceByVariant = {
  default:
    "bg-background [@media(hover:hover)]:has-[>label:hover]:not-has-[>label_input:disabled]:bg-card-hover has-[>label_input:checked]:bg-card-hover",
  outline:
    "bg-background inset-ring inset-ring-border [@media(hover:hover)]:has-[>label:hover]:not-has-[>label_input:disabled]:bg-card-hover",
  muted:
    "bg-muted [@media(hover:hover)]:has-[>label:hover]:not-has-[>label_input:disabled]:bg-muted-hover has-[>label_input:checked]:bg-muted-hover",
} as const;

/**
 * Carte d'une ligne de choix qui révèle un contenu. Enfants directs : ItemChoiceRow, puis ItemReveal
 * (les états lisent le contrôle de la ligne en enfant direct : ne pas l'envelopper).
 * Variante outline par défaut (celle des choix), contre default pour Item.
 */
export function ItemChoice({
  variant = "outline",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: "default" | "outline" | "muted" }) {
  return (
    <div
      data-slot="item-choice"
      className={cn(
        "flex w-full min-w-0 flex-col rounded-2xl text-foreground transition-[background-color,box-shadow] duration-fast",
        choiceByVariant[variant],
        // Choisie : bordure primary de 1 px. Focus clavier sur le contrôle de la ligne : halo sur toute la carte.
        "has-[>label_input:checked]:inset-ring has-[>label_input:checked]:inset-ring-primary",
        focusWithinChoiceCard,
        // Désactivé : l'opacité est portée par la carte, pas une seconde fois par le contrôle de la ligne.
        "has-[>label_input:disabled]:opacity-disabled [&>label_*:has(>input:disabled)]:opacity-100!",
        className,
      )}
      {...props}
    />
  );
}

/** La ligne cliquable d'un ItemChoice : un <label> qui contient ItemMedia (Radio ou Checkbox) et ItemContent. */
export function ItemChoiceRow({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="item-choice-row"
      className={cn(
        "flex w-full min-w-0 cursor-pointer items-start gap-4 p-4 text-left has-[input:disabled]:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Contenu révélé sous la ligne quand elle est choisie, après un séparateur, sur toute la largeur de la carte.
 * Fermé, il est inerte (ni focus, ni lecteur d'écran) et ses champs sont désactivés : ils ne partent pas
 * avec le formulaire et leur validation (required) ne bloque pas l'envoi. Il se ferme plus vite qu'il ne s'ouvre.
 * className va au bloc de contenu (pile de 8 px) ; les autres props à l'enveloppe animée.
 */
export function ItemReveal({ open, className, children, ...props }: ComponentProps<"div"> & { open: boolean }) {
  return (
    <div
      data-slot="item-reveal"
      data-state={open ? "open" : "closed"}
      inert={!open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] ease-out",
        open ? "grid-rows-[1fr] opacity-100 duration-normal" : "grid-rows-[0fr] opacity-0 duration-fast",
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <Separator spacing="none" className="px-4" />
        <fieldset disabled={!open} className="contents">
          <div className={cn("flex flex-col gap-2 p-4", className)}>{children}</div>
        </fieldset>
      </div>
    </div>
  );
}

/** Pile de lignes espacées de 8 px. Pour une liste, la rendre en <ul> (asChild) ; pour un choix, utiliser RadioGroup. */
export function ItemGroup({ asChild = false, className, ...props }: ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div";
  return <Comp data-slot="item-group" className={cn("flex flex-col gap-2", className)} {...props} />;
}
