"use client";

import { useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/**
 * Voile commun à Dialog, Sheet, Modal Stack et Dropdown Menu (forme mobile) : color/overlay sous la surcouche,
 * la page derrière ne réagit plus. Entre en fondu (duration-slow), sort plus vite (duration-fast).
 * Même niveau que la surcouche (z-modal) : c'est l'ordre du DOM qui empile. Une surcouche ouverte par-dessus une
 * autre (confirmation sur un paiement) pose ainsi son voile au-dessus de la première, pas dessous.
 */
export const overlayClass =
  "overlay-motion fixed inset-0 z-modal bg-overlay data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out";

/**
 * Variante du voile pour les feuilles : il part à la même vitesse que la feuille (duration-normal),
 * pour qu'elle ne glisse pas sur une page déjà dévoilée.
 */
export const overlaySheetClass = cn(
  overlayClass,
  "data-[state=closed]:[animation-duration:var(--transition-duration-normal)]",
);

/**
 * À l'ouverture, le focus va sur la surcouche elle-même (son titre est lu), pas sur le premier bouton :
 * Entrée ne peut pas lancer une action (« Supprimer ») par mégarde. Tab mène ensuite au premier élément.
 * Une surcouche peut passer son propre onOpenAutoFocus (et appeler event.preventDefault()).
 */
export function focusContentOnOpen(handler?: (event: Event) => void) {
  return (event: Event) => {
    handler?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    (event.target as HTMLElement | null)?.focus({ preventScroll: true });
  };
}

/**
 * Focus à l'ouverture (focusContentOnOpen) et au retour : à la fermeture, le focus revient à l'élément qui l'avait
 * avant l'ouverture. Radix le rend au déclencheur, mais une surcouche pilotée par open n'en a pas : le focus tombait
 * sur body, même quand une autre surcouche restait ouverte dessous (re-review du 22/10, point 30 : confirmation
 * « Quitter le paiement ? » par-dessus le paiement). Un onCloseAutoFocus qui appelle preventDefault() garde la main.
 */
export function useFocusReturn(
  onOpenAutoFocus?: (event: Event) => void,
  onCloseAutoFocus?: (event: Event) => void,
) {
  const previous = useRef<HTMLElement | null>(null);
  const focusOnOpen = focusContentOnOpen(onOpenAutoFocus);
  return {
    onOpenAutoFocus: (event: Event) => {
      const active = document.activeElement;
      previous.current = active instanceof HTMLElement && active !== document.body ? active : null;
      focusOnOpen(event);
    },
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      if (event.defaultPrevented) return;
      const target = previous.current;
      previous.current = null;
      if (!target?.isConnected) return;
      event.preventDefault();
      target.focus({ preventScroll: true });
    },
  };
}

/**
 * Forme d'une surcouche adaptative (Dialog, Dropdown Menu).
 * auto : suit la fenêtre, feuille du bas sous 640 px (web et app), forme ordinateur au-dessus.
 * dialog / sheet : forme imposée (la doc s'en sert pour montrer la forme mobile dans un cadre de téléphone).
 */
export type Presentation = "auto" | "dialog" | "sheet";

// Point de rupture sm du DS (--breakpoint-sm, 640 px) : règle des surcouches du 21/10.
const LARGE_QUERY = "(min-width: 40rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(LARGE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * true quand la surcouche doit se rendre en feuille du bas. Au rendu serveur, forme ordinateur : la surcouche
 * est fermée à ce moment-là, la forme se règle avant l'ouverture. L'état ouvert survit au changement de forme.
 */
export function useSheetPresentation(presentation: Presentation = "auto") {
  const large = useSyncExternalStore(subscribe, () => window.matchMedia(LARGE_QUERY).matches, () => true);
  return presentation === "auto" ? !large : presentation === "sheet";
}

/**
 * Titre de la feuille d'un champ (Select, Combobox) : le texte du Label relié au déclencheur (htmlFor = id), sans
 * l'astérisque, le bouton d'aide ni le texte réservé aux lecteurs d'écran. Lu à l'ouverture : le Label est rendu à côté du champ, hors du composant.
 */
export function fieldLabelText(control: HTMLButtonElement | null) {
  const label = control?.labels?.[0];
  if (!label) return undefined;
  const copy = label.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[aria-hidden], button, .sr-only").forEach((node) => node.remove());
  return copy.textContent?.trim() || undefined;
}

/**
 * Forme d'une liste de choix (Select, Combobox, Multi Combobox, indicatif d'Input Phone) : les formes de Presentation,
 * plus stack (Modal Stack plein écran, pour une liste longue).
 */
export type ListPresentation = Presentation | "stack";

/** Règle des surcouches (Romain, 22/10) : sous 640 px, feuille du bas jusqu'à 4 options, Modal Stack au-delà. */
export const STACK_THRESHOLD = 4;

/**
 * Forme d'une liste de choix. auto : la liste sous le champ à partir de 640 px ; en dessous (web et app), feuille du
 * bas jusqu'à STACK_THRESHOLD options, Modal Stack au-delà. dialog / sheet / stack : forme imposée (la doc s'en sert
 * dans un cadre de téléphone).
 */
export function useListPresentation(presentation: ListPresentation = "auto", count: number): "dialog" | "sheet" | "stack" {
  const mobile = useSheetPresentation(presentation === "stack" ? "sheet" : presentation);
  if (!mobile) return "dialog";
  if (presentation === "sheet" || presentation === "stack") return presentation;
  return count > STACK_THRESHOLD ? "stack" : "sheet";
}
