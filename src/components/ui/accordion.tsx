"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { focusRing } from "@/components/ui/focus";
import { cn, frTypo } from "@/lib/utils";

type AccordionProps = {
  /** Texte de l'en-tête, en question ou en sujet. */
  label: ReactNode;
  /** Icône lucide-react avant le libellé (ex. <CirclePlus />). */
  icon?: ReactNode;
  /** Highlight : libellé et contenu roses, pour un point mis en avant (aide, offre). */
  tone?: "neutral" | "highlight";
  /** Niveau du titre qui entoure l'en-tête (défaut 3) : permet de parcourir une FAQ par titres au lecteur d'écran. */
  headingLevel?: 2 | 3 | 4;
  defaultOpen?: boolean;
  /** Ouverture pilotée : avec onOpenChange. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Contenu montré à l'ouverture. */
  children: ReactNode;
};

/**
 * Un libellé qui ouvre ou ferme un contenu secondaire. Chaque Accordion est indépendant :
 * plusieurs peuvent être ouverts en même temps. Posé sur la surface du parent, sans fond.
 */
export function Accordion({
  label,
  icon,
  tone = "neutral",
  headingLevel = 3,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
  children,
}: AccordionProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  label = frTypo(label);
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const id = useId();
  const toggle = () => {
    setOpenState(!open);
    onOpenChange?.(!open);
  };
  const toneText =
    tone === "highlight" ? "text-highlight-soft-foreground" : null;
  const Heading = `h${headingLevel}` as const;

  return (
    <div
      className={cn("flex flex-col", className)}
      data-state={open ? "open" : "closed"}
    >
      <Heading className="m-0">
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={toggle}
          className={cn(
            // Zone de clic de 36 px centrée sur l'en-tête de 20 px, sans changer la mise en page.
            "relative flex w-full cursor-pointer items-center gap-3 rounded-md text-left text-label-md text-foreground before:absolute before:inset-x-0 before:-inset-y-2",
            "[&_svg]:shrink-0 [&>svg:first-child]:icon-lg",
            toneText,
            focusRing,
          )}
        >
          {icon}
          <span className="flex-1">{label}</span>
          <ChevronRight
            aria-hidden
            className={cn(
              "icon-sm transition-transform duration-normal ease-out",
              !toneText && "text-muted-foreground",
              open && "rotate-90",
            )}
          />
        </button>
      </Heading>
      {/* Hauteur animée de 0 à son contenu (grille 0fr → 1fr), avec un fondu comme Item Reveal : avec « réduire les
          animations », la hauteur saute et seul le fondu reste. Fermé, le contenu est hors de portée du clavier et
          des lecteurs d'écran. */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-normal ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div
          id={`${id}-content`}
          role="region"
          aria-labelledby={`${id}-trigger`}
          inert={!open}
          className="overflow-hidden"
        >
          <div
            className={cn(
              "flex flex-col gap-1 pt-2 text-body-sm text-muted-foreground",
              icon && "pl-8",
              toneText,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
