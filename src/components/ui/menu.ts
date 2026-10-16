import { cva } from "class-variance-authority";
import { inputVariants } from "@/components/ui/field-styles";
import { focusFieldTrigger, focusFieldTriggerDestructive } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

/**
 * Styles du panneau Dropdown Menu (Figma) : fond popover, bordure, shadow-md, rayon 16, marge 8.
 * Partagés par Select, Combobox, Multi Combobox et, plus tard, Dropdown Menu.
 */
export const menuPanel =
  "z-popover overflow-hidden rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-md outline-none";

/**
 * Ligne de Dropdown Menu (Dropdown Menu Item) : la ligne active (survol, flèches) prend popover-hover ;
 * la ligne choisie ne change pas de fond, elle porte seulement la coche (pas deux lignes surlignées).
 */
export const menuItemVariants = cva(
  [
    "relative flex w-full cursor-pointer items-center rounded-md text-left text-foreground outline-none select-none",
    "data-highlighted:bg-popover-hover",
    "data-disabled:pointer-events-none data-disabled:opacity-disabled aria-disabled:pointer-events-none aria-disabled:opacity-disabled",
    "[&_svg]:icon-sm [&_svg]:shrink-0",
  ],
  {
    variants: {
      // 28 · 34 · 50 px, comme le Figma.
      size: {
        sm: "gap-2 px-2 py-1.5 text-label-sm",
        md: "gap-2 p-2 text-label-md",
        lg: "gap-3 px-3 py-4 text-label-md",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Déclencheur en forme de champ (Select, Combobox) : même taille, bordure et erreur que Input,
 * mais c'est un bouton. Halo comme Input : au focus (souris comprise) et tant que la liste est ouverte
 * (choix de l'utilisateur ; le Figma ne mettait pas d'anneau au clic).
 */
export function fieldTriggerClass({ invalid }: { invalid?: boolean }) {
  return cn(
    inputVariants({ invalid }),
    "cursor-pointer justify-between text-left",
    focusFieldTrigger,
    invalid && focusFieldTriggerDestructive,
    "disabled:pointer-events-none disabled:opacity-disabled data-placeholder:text-muted-foreground",
  );
}
