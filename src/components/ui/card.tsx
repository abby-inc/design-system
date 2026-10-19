import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn, frTypo } from "@/lib/utils";

/*
 * Inspiré de shadcn/ui : chaque partie porte un data-slot, l'en-tête est une grille qui place CardAction
 * à droite du titre et de la description. Variables posées par Card et lues par les parties :
 * --card-p (padding), --card-divider (couleur des filets), --card-muted (texte secondaire).
 */
const cardVariants = cva(
  "group/card relative flex flex-col overflow-hidden rounded-2xl text-card-foreground",
  {
    variants: {
      variant: {
        outline: "bg-card inset-ring inset-ring-border",
        soft: "",
        solid: "",
      },
      tone: {
        neutral:
          "[--card-divider:var(--color-border)] [--card-muted:var(--color-muted-foreground)]",
        // Filet comme Separator Highlight (décision de l'utilisateur, 16/10). Texte secondaire en
        // card-foreground : muted-foreground descend à 3,9:1 sur highlight-soft.
        highlight:
          "[--card-divider:var(--color-highlight-soft-foreground)] [--card-muted:var(--color-card-foreground)]",
      },
      size: { md: "[--card-p:--spacing(4)]", sm: "[--card-p:--spacing(3)]" },
    },
    compoundVariants: [
      { variant: "soft", tone: "neutral", className: "bg-muted" },
      { variant: "soft", tone: "highlight", className: "bg-highlight-subtle" },
      { variant: "solid", tone: "highlight", className: "bg-highlight-soft" },
    ],
    defaultVariants: { variant: "outline", tone: "neutral", size: "md" },
  },
);

// Carte cliquable (un CardLink dans le titre) : appui, survol et halo de focus sur toute la carte.
// Déclenchés depuis le lien seul (:hover / :active du lien) : un bouton du pied ou de CardAction ne fait
// ni réduire ni colorer la carte.
const clickable = cn(
  "has-data-[slot=card-link]:transition-[background-color,box-shadow,scale] has-data-[slot=card-link]:duration-fast has-data-[slot=card-link]:ease-out",
  "motion-safe:has-[[data-slot=card-link]:active]:scale-(--scale-press-subtle)",
  "has-[[data-slot=card-link]:focus-visible]:ring-[3px] has-[[data-slot=card-link]:focus-visible]:ring-ring",
  // Comme les autres composants à bordure : la bordure fonce au focus (Outline).
  "has-[[data-slot=card-link]:focus-visible]:inset-ring-focus-border",
);
const clickableHover = {
  outline: "has-[[data-slot=card-link]:hover]:bg-muted",
  "soft-neutral": "has-[[data-slot=card-link]:hover]:bg-muted-hover",
  "soft-highlight":
    "has-[[data-slot=card-link]:hover]:bg-highlight-subtle-hover",
  solid: "has-[[data-slot=card-link]:hover]:bg-highlight-soft-hover",
} as const;

// Carte cliquable : dans CardAction et CardFooter, seuls les éléments qui se cliquent passent au-dessus du lien
// étendu ; le reste (chevron, badge, texte) laisse passer le clic au lien de la carte.
const passThrough = cn(
  "[&>:is(a,button,input,select,textarea,[tabindex])]:relative [&>:is(a,button,input,select,textarea,[tabindex])]:z-10",
  "[&>:not(:is(a,button,input,select,textarea,[tabindex]))]:pointer-events-none",
);

type CardProps = ComponentProps<"div"> & {
  /** sm : padding de 12 px au lieu de 16, pour une carte dense. */
  size?: "md" | "sm";
  /** Filet sous l'en-tête et au-dessus du pied (comme le Figma). Par défaut aucun filet, comme shadcn. */
  divided?: boolean;
} &
  // Outline et Soft en Neutral ; Soft et Solid en Highlight (une seule zone rose par écran).
  (
    | { variant?: "outline" | "soft"; tone?: "neutral" }
    | { variant: "soft" | "solid"; tone: "highlight" }
  );

/**
 * Surface qui regroupe un contenu : en-tête, corps, actions. Pas d'état propre : seuls ses boutons et liens
 * sont interactifs, sauf une carte cliquable (CardLink). Largeur fixe ou étirée par le parent.
 */
export function Card({
  variant = "outline",
  tone = "neutral",
  size = "md",
  divided = false,
  className,
  ...props
}: CardProps) {
  const hover =
    clickableHover[variant === "soft" ? (`soft-${tone}` as const) : variant];
  return (
    <div
      data-slot="card"
      data-divided={divided || undefined}
      className={cn(
        cardVariants({ variant, tone, size }),
        clickable,
        hover,
        className,
      )}
      {...props}
    />
  );
}

/** Image pleine largeur en haut de la carte (offre, témoignage). Mettre un <img> dedans. */
export function CardMedia({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-media"
      className={cn(
        "overflow-hidden [&>img]:block [&>img]:w-full [&>img]:object-cover",
        className,
      )}
      {...props}
    />
  );
}

/** En-tête : titre, description, et à droite une action (CardAction). */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        // Seule partie de la carte (ou dernière) : padding du bas aussi, le titre ne touche jamais le bord.
        "grid auto-rows-min items-start gap-x-3 gap-y-1 px-(--card-p) pt-(--card-p) last:pb-(--card-p)",
        // minmax(0, 1fr) : un titre long passe à la ligne au lieu de pousser CardAction hors de la carte.
        "has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]",
        // CardAction couvre titre et description (ligne 1, sur 2 lignes) ; sans description, la ligne 1 seule.
        // Écrit en une règle (grid-row: 1 / span 2) : un row-span seul effacerait la ligne de départ.
        "[&:has([data-slot=card-description])>[data-slot=card-action]]:row-[1/span_2]",
        "group-data-divided/card:border-b group-data-divided/card:border-(--card-divider) group-data-divided/card:pb-(--card-p)",
        className,
      )}
      {...props}
    />
  );
}

/** Titre de la carte : un h3 par défaut, à régler selon le niveau de titre de la page. */
export function CardTitle({
  as: Heading = "h3",
  className,
  children,
  ...props
}: ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return (
    <Heading data-slot="card-title" className={cn("min-w-0 text-label-lg [overflow-wrap:anywhere]", className)} {...props}>
      {frTypo(children)}
    </Heading>
  );
}

/** Sous-titre sous le titre, en texte secondaire. */
export function CardDescription({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("min-w-0 text-body-sm text-(--card-muted) [overflow-wrap:anywhere]", className)}
      {...props}
    >
      {frTypo(children)}
    </p>
  );
}

/** Bouton, badge ou menu en haut à droite de l'en-tête, aligné sur le titre. Reste cliquable dans une carte cliquable. */
export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-start-1 self-start justify-self-end",
        passThrough,
        className,
      )}
      {...props}
    />
  );
}

/**
 * Rend toute la carte cliquable : à mettre dans CardTitle, autour du texte du titre. Le lien s'étend à toute
 * la surface (::after) ; le halo de focus est porté par la carte.
 */
export function CardLink({
  asChild,
  className,
  ...props
}: ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      data-slot="card-link"
      className={cn("outline-none after:absolute after:inset-0", className)}
      {...props}
    />
  );
}

/** Corps : contenu libre. */
export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      // Vide : masqué, pas de 32 px de blanc.
      className={cn("flex flex-col gap-2 p-(--card-p) text-body-sm empty:hidden", className)}
      {...props}
    />
  );
}

/** Pied : une action principale au plus, ou un lien. Reste cliquable dans une carte cliquable. */
export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex flex-wrap items-center gap-2 px-(--card-p) pb-(--card-p)",
        // Juste après l'en-tête ou l'image (sans corps) : padding du haut, le pied ne colle pas.
        "[[data-slot=card-header]+&]:pt-(--card-p) [[data-slot=card-media]+&]:pt-(--card-p)",
        passThrough,
        "group-data-divided/card:border-t group-data-divided/card:border-(--card-divider) group-data-divided/card:pt-(--card-p)",
        className,
      )}
      {...props}
    />
  );
}
