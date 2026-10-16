import { cva } from "class-variance-authority";
import { focusWithinField, focusWithinFieldDestructive } from "@/components/ui/focus";

/**
 * Cadre du champ : la bordure (inset-ring, sans changer la taille) et l'anneau de focus
 * sont sur le cadre, qui entoure les icônes et textes collés autour de la saisie.
 */
export const inputVariants = cva(
  [
    "flex w-full min-w-0 cursor-text items-center bg-background text-foreground transition-[box-shadow] duration-fast",
    "inset-ring inset-ring-input hover:inset-ring-input-hover",
    // Focus sur le cadre quand la saisie a le focus ; sur le bouton Effacer, c'est lui qui le porte.
    focusWithinField,
    "has-disabled:pointer-events-none has-disabled:opacity-disabled",
    "[&_svg]:shrink-0 [&_svg]:text-muted-foreground",
    // Une seule taille (md du Figma : 42 px = 12 + 18 + 12), à la demande de l'utilisateur ; en ajouter si besoin.
    "gap-2 rounded-2xl px-4 py-3 text-body-sm [&_svg]:icon-md",
  ],
  {
    variants: {
      invalid: {
        true: ["inset-ring-destructive hover:inset-ring-destructive-hover", focusWithinFieldDestructive],
        false: "",
      },
    },
    defaultVariants: { invalid: false },
  },
);
