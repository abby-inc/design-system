import type { ComponentProps, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { Spinner } from "@/components/ui/spinner";
import { cn, frTypo } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex max-w-full shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-transparent text-label-sm [&_svg]:icon-xs [&_svg]:shrink-0",
  {
    variants: {
      variant: { solid: "", soft: "", outline: "border-border bg-background text-foreground" },
      tone: { neutral: "", destructive: "", highlight: "", success: "", warning: "", info: "" },
      size: {
        sm: "h-5 px-2",
        md: "h-8 px-3",
      },
    },
    compoundVariants: [
      { variant: "solid", tone: "neutral", className: "bg-primary text-primary-foreground" },
      { variant: "solid", tone: "destructive", className: "bg-destructive text-destructive-foreground" },
      { variant: "soft", tone: "neutral", className: "bg-secondary text-foreground" },
      { variant: "soft", tone: "highlight", className: "bg-highlight-subtle text-highlight-soft-foreground" },
      { variant: "soft", tone: "destructive", className: "bg-destructive-soft text-destructive-soft-foreground" },
      { variant: "soft", tone: "success", className: "bg-success-soft text-success-soft-foreground" },
      { variant: "soft", tone: "warning", className: "bg-warning-soft text-warning-soft-foreground" },
      { variant: "soft", tone: "info", className: "bg-info-soft text-info-soft-foreground" },
    ],
    defaultVariants: { variant: "solid", tone: "neutral", size: "md" },
  },
);

/** Combinaisons du Figma : Solid en Neutral et Destructive, Outline en Neutral, Soft dans toutes les tones. */
type BadgeTone =
  | { variant?: "solid"; tone?: "neutral" | "destructive" }
  | { variant: "soft"; tone?: "neutral" | "highlight" | "destructive" | "success" | "warning" | "info" }
  | { variant: "outline"; tone?: "neutral" };

type BadgeProps = Omit<ComponentProps<"span">, "children"> &
  BadgeTone & {
    size?: "sm" | "md";
    /** Libellé : un ou deux mots ; trop long, il se raccourcit. */
    children: ReactNode;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
    /** Statut en cours de traitement (« Envoi… ») : spinner à gauche. */
    loading?: boolean;
  };

/** Étiquette courte, non interactive : un statut, une catégorie, une mise en avant. */
export function Badge({
  variant,
  tone,
  size,
  iconLeft,
  iconRight,
  loading = false,
  className,
  children,
  ...props
}: BadgeProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  children = frTypo(children);
  return (
    <span className={cn(badgeVariants({ variant, tone, size }), className)} {...props}>
      {/* Le libellé (« Envoi… ») dit déjà l'état : spinner décoratif. */}
      {loading && <Spinner label={false} />}
      {iconLeft}
      <span className="truncate">{children}</span>
      {iconRight}
    </span>
  );
}
