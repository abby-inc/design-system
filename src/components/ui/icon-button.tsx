import type { ComponentProps, ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Spinner } from "@/components/ui/spinner";
import { buttonBase, buttonTones } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const iconButtonVariants = cva(buttonBase, {
  variants: {
    // link existe pour partager buttonTones, mais n'est pas proposé (pas de lien icône seule).
    variant: { primary: "pressable", secondary: "pressable", outline: "pressable", ghost: "pressable", link: "" },
    tone: { neutral: "", destructive: "" },
    // Carré : 20 · 32 · 42 · 52, icône 12 · 16 · 18 · 20 (Figma).
    // xs : zone de clic invisible portée à 24 px (cible minimale), sans changer le dessin.
    size: {
      xs: "relative size-5 before:absolute before:-inset-0.5 [&_svg]:icon-xs",
      // sm : zone de clic invisible de 40 × 44 px, sans chevaucher un voisin à 8 px (audit du 19/10).
      sm: "relative size-8 before:absolute before:-inset-x-1 before:-inset-y-1.5 [&_svg]:icon-sm",
      md: "size-10.5 [&_svg]:icon-md",
      lg: "size-13 [&_svg]:icon-lg",
    },
  },
  compoundVariants: [...buttonTones],
  defaultVariants: { variant: "ghost", tone: "neutral", size: "md" },
});

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  /** Libellé accessible obligatoire : l'icône seule ne dit rien aux lecteurs d'écran. */
  "aria-label": string;
  icon: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  tone?: "neutral" | "destructive";
  size?: "xs" | "sm" | "md" | "lg";
  loading?: boolean;
  asChild?: boolean;
  children?: ReactNode;
};

/** Bouton carré qui ne porte qu'une icône (fermer, plus d'options, retour). */
export function IconButton({
  icon,
  variant,
  tone,
  size,
  loading = false,
  asChild = false,
  disabled,
  className,
  children,
  ...props
}: IconButtonProps) {
  const Comp = asChild ? Slot : "button";
  const content = loading ? <Spinner label={false} /> : icon;
  const inactive = disabled || loading;
  return (
    <Comp
      // type="button" par défaut : ne soumet pas le formulaire qui l'entoure.
      type={asChild ? undefined : (props.type ?? "button")}
      className={cn(
        iconButtonVariants({ variant, tone, size }),
        asChild && inactive && "pointer-events-none opacity-disabled",
        className,
      )}
      disabled={asChild ? undefined : inactive}
      aria-disabled={asChild && inactive ? true : undefined}
      tabIndex={asChild && inactive ? -1 : undefined}
      aria-busy={loading || undefined}
      title={props.title ?? props["aria-label"]}
      {...props}
    >
      {asChild ? children : content}
    </Comp>
  );
}
