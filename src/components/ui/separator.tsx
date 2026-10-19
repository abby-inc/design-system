import type { ComponentProps, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn, frTypo } from "@/lib/utils";

const separatorVariants = cva("flex shrink-0 items-center", {
  variants: {
    orientation: { horizontal: "w-full flex-row", vertical: "h-full min-h-4 flex-col self-stretch" },
    // Marge autour du filet : hauteur (ou largeur) minimale, le libellé tient dedans.
    spacing: { none: "", regular: "", spacious: "" },
    tone: { neutral: "text-muted-foreground", highlight: "text-highlight-soft-foreground" },
  },
  compoundVariants: [
    { orientation: "horizontal", spacing: "regular", className: "min-h-2" },
    { orientation: "horizontal", spacing: "spacious", className: "min-h-4" },
    { orientation: "vertical", spacing: "regular", className: "min-w-2" },
    { orientation: "vertical", spacing: "spacious", className: "min-w-4" },
  ],
  defaultVariants: { orientation: "horizontal", spacing: "regular", tone: "neutral" },
});

const lineTone = { neutral: "bg-border", highlight: "bg-highlight-soft-foreground" };

type SeparatorProps = Omit<ComponentProps<"div">, "children"> & {
  orientation?: "horizontal" | "vertical";
  spacing?: "none" | "regular" | "spacious";
  /** Highlight : filet et libellé roses, sur une surface rose (Card, Plan Card). */
  tone?: "neutral" | "highlight";
  /** Texte au centre du filet (« OU »). */
  label?: ReactNode;
  /** true (défaut) : purement visuel, caché aux lecteurs d'écran. false : role="separator", il structure le contenu. */
  decorative?: boolean;
};

/** Filet qui sépare deux groupes de contenu, avec ou sans libellé au centre. */
export function Separator({
  orientation = "horizontal",
  spacing = "regular",
  tone = "neutral",
  label,
  decorative = true,
  className,
  ...props
}: SeparatorProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  label = frTypo(label);
  const line = cn("flex-1", orientation === "horizontal" ? "h-px" : "w-px", lineTone[tone]);
  return (
    <div
      {...(decorative
        ? { "aria-hidden": label ? undefined : true, role: "none" }
        : { role: "separator", "aria-orientation": orientation })}
      className={cn(separatorVariants({ orientation, spacing, tone }), className)}
      {...props}
    >
      <span className={line} />
      {label && (
        <span className={cn("text-body-xs", orientation === "horizontal" ? "px-2" : "py-2")}>{label}</span>
      )}
      {label && <span className={line} />}
    </div>
  );
}
