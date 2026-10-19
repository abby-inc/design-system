import type { ComponentProps, ReactNode } from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Spinner } from "@/components/ui/spinner";
import { focusRing, focusRingDestructive } from "@/components/ui/focus";
import { cn, frTypo } from "@/lib/utils";

/**
 * Base commune à Button, Icon Button et Social Button : pilule, focus du design system
 * (halo gris, voir focus.ts), désactivé à opacity-disabled. La transition vient de pressable
 * (appui, ajouté par variante) ou de transition-colors (Link), pas d'ici.
 */
export const buttonBase = cn(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full disabled:pointer-events-none disabled:opacity-disabled aria-busy:pointer-events-none [&_svg]:shrink-0",
  focusRing,
);

/** Couleurs par variante et tone, partagées par Button et Icon Button (Figma : Variant × Tone × State). */
export const buttonTones = [
  { variant: "primary", tone: "neutral", className: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed" },
  { variant: "primary", tone: "destructive", className: "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-pressed" },
  { variant: "secondary", tone: "neutral", className: "bg-secondary text-secondary-foreground hover:bg-muted-hover active:bg-muted-pressed" },
  { variant: "secondary", tone: "destructive", className: "bg-destructive-soft text-destructive-soft-foreground hover:bg-destructive-soft-hover active:bg-destructive-soft-pressed" },
  { variant: "outline", tone: "neutral", className: "bg-background text-foreground inset-ring inset-ring-border hover:bg-muted active:bg-muted-hover" },
  { variant: "outline", tone: "destructive", className: "bg-background text-destructive inset-ring inset-ring-destructive hover:bg-destructive-soft active:bg-destructive-soft-hover" },
  { variant: "ghost", tone: "neutral", className: "text-foreground hover:bg-muted active:bg-muted-hover" },
  { variant: "ghost", tone: "destructive", className: "text-destructive hover:bg-destructive-soft active:bg-destructive-soft-hover" },
  { variant: "link", tone: "neutral", className: "text-foreground underline underline-offset-4 hover:text-primary-hover active:text-primary-pressed" },
  { variant: "link", tone: "destructive", className: "text-destructive underline underline-offset-4 hover:text-destructive-hover active:text-destructive-pressed" },
  // Une action qui détruit : bordure et halo de focus en destructive.
  { tone: "destructive", className: focusRingDestructive },
] as const;

export const buttonVariants = cva(buttonBase, {
  variants: {
    // Appui (pressable : réduction à 97 % pendant qu'on appuie) sauf sur Link, un lien texte.
    variant: {
      primary: "pressable",
      secondary: "pressable",
      outline: "pressable",
      ghost: "pressable",
      link: "transition-colors duration-fast",
    },
    tone: { neutral: "", destructive: "" },
    // Hauteur = padding + interligne du libellé, comme le Figma : 24 · 32 · 42 · 52.
    size: {
      xs: "px-2 py-1 text-label-sm [&_svg]:icon-xs",
      // sm (32 px dessinés) : zone de clic invisible portée à 44 px de haut pour le doigt (audit du 19/10).
      sm: "relative px-3 py-2 text-label-sm before:absolute before:inset-x-0 before:-inset-y-1.5 [&_svg]:icon-sm",
      md: "px-4 py-3 text-label-md [&_svg]:icon-md",
      lg: "px-5 py-4 text-label-lg [&_svg]:icon-lg",
    },
  },
  compoundVariants: [
    ...buttonTones,
    // Link : même hauteur, padding horizontal réduit (8 px en md).
    { variant: "link", size: "xs", className: "px-1" },
    { variant: "link", size: "sm", className: "px-1.5" },
    { variant: "link", size: "md", className: "px-2" },
    { variant: "link", size: "lg", className: "px-2.5" },
  ],
  defaultVariants: { variant: "primary", tone: "neutral", size: "md" },
});

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "link";
export type ButtonSize = "xs" | "sm" | "md" | "lg";

type ButtonProps = ComponentProps<"button"> & {
  /** Primary (une seule par écran) > Secondary > Outline > Ghost > Link (aller vers une autre page). */
  variant?: ButtonVariant;
  /** Destructive pour une action qui supprime ou annule : rouge, et focus en rouge. */
  tone?: "neutral" | "destructive";
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Action en cours : spinner à la place de l'icône de gauche, bouton inactif. */
  loading?: boolean;
  /** Rend l'enfant (ex. un lien) avec le style du bouton. disabled / loading le rendent inactif (non cliquable, hors Tab). */
  asChild?: boolean;
};

/** Déclenche une action dans un écran ou un formulaire. */
export function Button({
  className,
  variant,
  tone,
  size,
  iconLeft,
  iconRight,
  loading = false,
  asChild = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const inactive = disabled || loading;
  return (
    <Comp
      // type="button" par défaut : dans un <form>, un clic n'envoie le formulaire que si on le demande (type="submit").
      type={asChild ? undefined : (props.type ?? "button")}
      className={cn(
        buttonVariants({ variant, tone, size }),
        // Un lien (asChild) ne connaît pas disabled : on le neutralise à la main.
        asChild && inactive && "pointer-events-none opacity-disabled",
        className,
      )}
      disabled={asChild ? undefined : inactive}
      aria-disabled={asChild && inactive ? true : undefined}
      tabIndex={asChild && inactive ? -1 : undefined}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner label={false} /> : iconLeft}
      <Slottable>{frTypo(children)}</Slottable>
      {iconRight}
    </Comp>
  );
}
