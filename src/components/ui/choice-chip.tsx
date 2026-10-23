import type { ComponentProps, ReactNode } from "react";
import { focusWithinChoice } from "@/components/ui/focus";
import { cn, frTypo } from "@/lib/utils";

/*
 * Pastille de choix (décision du 23/10, écran « Comment avez-vous connu Abby ? ») : un choix court parmi beaucoup,
 * en pilules qui passent à la ligne. Sert aussi aux filtres, aux tags et aux réponses rapides.
 * Un vrai input (radio ou checkbox), caché à l'écran mais pas aux lecteurs d'écran, porte le clavier et l'état ;
 * la pilule dessinée suit son état. Cible de 44 px de haut (min-h-11).
 */

type ChoiceChipProps = Omit<ComponentProps<"input">, "type" | "children" | "size"> & {
  /** radio (défaut) : un seul choix dans le groupe. checkbox : plusieurs choix possibles. */
  type?: "radio" | "checkbox";
  /** Icône facultative à gauche (lucide ou SocialIcon), décorative. */
  icon?: ReactNode;
  /** Le libellé, court (un à trois mots). */
  children: ReactNode;
};

/** Une pastille de choix. À poser dans un ChoiceChipGroup, qui porte la question. */
export function ChoiceChip({ type = "radio", icon, children, className, disabled, ...props }: ChoiceChipProps) {
  return (
    <label
      data-slot="choice-chip"
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-background px-4 text-label-md text-foreground inset-ring inset-ring-border",
        "transition-[background-color,box-shadow,color] duration-fast",
        // Survol seulement sur les appareils qui survolent (pas de fond collé après un tap).
        "[@media(hover:hover)]:hover:not-has-[input:disabled]:bg-card-hover",
        // Cochée : aplat primary (marine en clair, clair en sombre), texte primary-foreground.
        "has-[input:checked]:bg-primary has-[input:checked]:text-primary-foreground has-[input:checked]:inset-ring-primary",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-disabled",
        focusWithinChoice,
        className,
      )}
    >
      <input type={type} disabled={disabled} className="sr-only" {...props} />
      {icon && (
        <span aria-hidden className="flex [&_svg]:icon-sm">
          {icon}
        </span>
      )}
      {frTypo(children)}
    </label>
  );
}

type ChoiceChipGroupProps = Omit<ComponentProps<"fieldset">, "children"> & {
  /** La question posée (« Comment avez-vous connu Abby ? »). */
  legend: ReactNode;
  /** Cache la question à l'écran (un titre la porte déjà) sans la retirer des lecteurs d'écran. */
  hideLegend?: boolean;
  children: ReactNode;
};

/** Le groupe : la question, puis les pastilles, qui passent à la ligne avec 8 px d'écart. */
export function ChoiceChipGroup({ legend, hideLegend = false, className, children, ...props }: ChoiceChipGroupProps) {
  return (
    <fieldset data-slot="choice-chip-group" className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
      <legend className={cn("mb-3 text-label-md text-foreground", hideLegend && "sr-only")}>{frTypo(legend)}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}
