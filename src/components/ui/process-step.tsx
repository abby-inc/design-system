import type { ComponentProps, ReactNode } from "react";
import { Check } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn, frTypo } from "@/lib/utils";

// Pastille alignée en haut (décision du 19/10) : elle reste face à la première ligne d'un titre long.
const stepVariants = cva("flex w-full min-w-0 items-start gap-3 rounded-lg p-4", {
  variants: {
    state: {
      done: "",
      // Surface card : se détache d'un fond gris (surface-subtle, canvas) et, en sombre, du fond de page.
      current: "bg-card",
      upcoming: "",
    },
  },
  defaultVariants: { state: "upcoming" },
});

// Pastille de 28 px : coche (faite), numéro plein (en cours), numéro cerclé (à venir).
const bulletVariants = cva(
  "flex size-7 shrink-0 items-center justify-center rounded-full text-label-sm tabular-nums",
  {
    variants: {
      state: {
        done: "bg-foreground text-background",
        current: "bg-foreground text-background",
        upcoming: "inset-ring inset-ring-border text-muted-foreground",
      },
    },
    defaultVariants: { state: "upcoming" },
  },
);

const STATE_LABEL = { done: "Terminé", current: "En cours", upcoming: "À venir" } as const;

type ProcessStepState = keyof typeof STATE_LABEL;

type ProcessStepProps = Omit<ComponentProps<"li">, "title"> & {
  /** done : étape faite (coche). current : l'étape où en est le dossier, une seule. upcoming : à venir. */
  state?: ProcessStepState;
  /**
   * Numéro affiché dans la pastille (en cours, à venir) : le rang de l'étape dans la liste, aussi pour une étape
   * faite (non affiché, la coche le remplace). La liste ordonnée donne le rang aux lecteurs d'écran.
   */
  number: number;
  /** L'étape côté utilisateur (« Dossier envoyé au greffe »). */
  title: ReactNode;
  /** Facultatif : le délai, ou ce qu'il reste à faire. */
  description?: ReactNode;
};

/** Une étape d'un dossier suivi dans le temps. À placer dans ProcessSteps (liste ordonnée). */
export function ProcessStep({
  state = "upcoming",
  number,
  title,
  description,
  className,
  ...props
}: ProcessStepProps) {
  // Typographie française (frTypo) sur les textes passés en props.
  title = frTypo(title);
  description = frTypo(description);
  return (
    <li
      data-slot="process-step"
      data-state={state}
      aria-current={state === "current" ? "step" : undefined}
      className={cn(stepVariants({ state }), className)}
      {...props}
    >
      {/* Décorative : la liste ordonnée porte le rang, le texte caché porte l'état. */}
      <span aria-hidden className={bulletVariants({ state })}>
        {state === "done" ? <Check className="icon-sm" /> : number}
      </span>
      {/* pt-1.25 : la première ligne du titre (18 px) centrée sur la pastille (28 px). */}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.25 break-words">
        <span className="text-label-md text-foreground">
          <span className="sr-only">{STATE_LABEL[state]} : </span>
          {title}
        </span>
        {description && <span className="text-body-sm text-muted-foreground">{description}</span>}
      </span>
    </li>
  );
}

/** Liste ordonnée des étapes : faites, puis l'étape en cours, puis celles à venir. */
export function ProcessSteps({ className, ...props }: ComponentProps<"ol">) {
  // role="list" : Safari retire la sémantique d'une liste sans puces, et la pastille cachée compte sur elle pour le rang.
  return <ol role="list" data-slot="process-steps" className={cn("flex flex-col gap-2", className)} {...props} />;
}
