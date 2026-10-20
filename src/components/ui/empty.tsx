import type { ComponentProps } from "react";
import { cva } from "class-variance-authority";
import { cn, frTypo } from "@/lib/utils";

/*
 * Inspiré de shadcn/ui : un état vide en parties à assembler, centrées.
 * Ordre du Figma : EmptyMedia (illustration), EmptyContent (EmptyTitle + EmptyDescription),
 * EmptyActions (boutons), puis un éventuel lien secondaire (Button variant="link").
 */
const emptyVariants = cva("flex w-full min-w-0 flex-col items-center gap-4 rounded-2xl p-8 text-center", {
  variants: {
    variant: {
      // Le contour s'accorde à la zone qu'Empty remplace.
      ghost: "",
      outline: "border border-border bg-background",
      soft: "bg-muted",
      // Tirets du navigateur (environ 3/3 px) au lieu des 4/4 du Figma : pas de réglage en CSS.
      dashed: "border border-dashed border-border bg-background",
    },
  },
  defaultVariants: { variant: "ghost" },
});

type EmptyProps = ComponentProps<"div"> & {
  /**
   * ghost (défaut) : sans contour, dans une page ou une carte. outline : à la place d'une carte ou d'un tableau.
   * soft : encart gris. dashed : zone de dépôt ou à remplir.
   */
  variant?: "ghost" | "outline" | "soft" | "dashed";
};

/** Un état vide : ce qui manque, et comment le remplir. Remplace la liste tant qu'elle est vide. */
export function Empty({ variant = "ghost", className, ...props }: EmptyProps) {
  return <div data-slot="empty" className={cn(emptyVariants({ variant }), className)} {...props} />;
}

/** Illustration décorative : Decorative Icon, Picto ou Mascotte. */
export function EmptyMedia({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="empty-media" className={cn("flex shrink-0 items-center justify-center", className)} {...props} />;
}

/** Titre et phrase, l'un sous l'autre. */
export function EmptyContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      // Pas d'items-center : titre et phrase prennent toute la largeur (centrés par text-center), un mot très long
      // passe à la ligne au lieu de sortir de la boîte. 448 px au plus pour rester lisible en pleine page.
      className={cn("flex w-full max-w-md flex-col gap-1 break-words", className)}
      {...props}
    />
  );
}

/**
 * Ce qui manque (« Aucune facture pour l'instant »). Un h3 par défaut, à régler selon le niveau de titre de la page :
 * h1 quand l'état vide est le contenu principal d'un écran sans autre titre.
 */
export function EmptyTitle({
  as: Heading = "h3",
  className,
  children,
  ...props
}: ComponentProps<"h3"> & { as?: "h1" | "h2" | "h3" | "h4" }) {
  return (
    <Heading data-slot="empty-title" className={cn("text-label-lg text-foreground", className)} {...props}>
      {frTypo(children)}
    </Heading>
  );
}

/** Comment commencer, en une phrase. */
export function EmptyDescription({ className, children, ...props }: ComponentProps<"p">) {
  return (
    <p data-slot="empty-description" className={cn("text-body-sm text-muted-foreground", className)} {...props}>
      {frTypo(children)}
    </p>
  );
}

/** Boutons : un seul Primary, éventuellement un second en Outline. */
export function EmptyActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-actions"
      // Un libellé trop long pour la largeur passe à la ligne dans son bouton au lieu de déborder.
      className={cn(
        "flex w-full flex-wrap items-center justify-center gap-2 *:max-w-full *:whitespace-normal",
        className,
      )}
      {...props}
    />
  );
}
