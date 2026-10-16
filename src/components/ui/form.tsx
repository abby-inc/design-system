"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Éléments qui peuvent recevoir le focus, pour trouver le contrôle d'un groupe en erreur. */
const FOCUSABLE = "input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), [tabindex]:not([tabindex='-1'])";

/**
 * Pile de champs : porte l'espacement du design system entre les champs (24 px). Les champs se posent dedans,
 * l'un sous l'autre, dans l'ordre de saisie. Le bouton de validation se pose sous le formulaire, dans le conteneur.
 *
 * Après un envoi, si des champs sont en erreur, le focus va sur le premier : on sait tout de suite quoi corriger.
 */
export function Form({ className, onSubmit, ...props }: ComponentProps<"form">) {
  return (
    <form
      className={cn("flex w-full min-w-0 flex-col gap-6", className)}
      onSubmit={(event) => {
        const form = event.currentTarget;
        onSubmit?.(event);
        // Les erreurs posées par onSubmit sont rendues dans la foulée de l'événement : on cherche juste après.
        // (Pas requestAnimationFrame : il ne tourne pas dans un onglet en arrière-plan.)
        setTimeout(() => focusFirstInvalid(form));
      }}
      {...props}
    />
  );
}

/**
 * Place le focus sur le premier champ en erreur du formulaire. Form l'appelle après onSubmit ; l'appeler soi-même
 * quand les erreurs arrivent plus tard (validation par le serveur, ou asynchrone).
 */
export function focusFirstInvalid(form: HTMLFormElement) {
  const first = form.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!first || first.contains(document.activeElement)) return;
  const target = first.matches(FOCUSABLE) ? first : first.querySelector<HTMLElement>(FOCUSABLE);
  target?.focus();
}

/**
 * Ligne de 2 (parfois 3) champs courts qui vont ensemble : Prénom + Nom, Code postal + Ville. Ils se partagent la
 * largeur à parts égales, 16 px entre eux, et s'empilent sur un écran de moins de 640 px.
 */
export function FormRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex min-w-0 flex-col gap-6 sm:flex-row sm:items-start sm:gap-4 sm:*:min-w-0 sm:*:flex-1", className)}
      {...props}
    />
  );
}
