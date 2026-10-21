"use client";

import type { ComponentProps } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { IconButton } from "@/components/ui/icon-button";
import { cn, frTypo } from "@/lib/utils";

/**
 * Voile commun à Dialog, Sheet et Modal Stack : color/overlay sous la surcouche, la page derrière ne réagit plus.
 * Entre en fondu (duration-slow), sort plus vite (duration-fast).
 */
export const overlayClass =
  "overlay-motion fixed inset-0 z-overlay bg-overlay data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out";

/**
 * Variante du voile pour Sheet et Modal Stack : il part à la même vitesse que la feuille (duration-normal),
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

/** Dialogue modal desktop. Contrôlé (open / onOpenChange) ou piloté par DialogTrigger. */
export const Dialog = DialogPrimitive.Root;

/** L'élément qui ouvre le dialogue (asChild sur un Button). Le focus y revient à la fermeture. */
export const DialogTrigger = DialogPrimitive.Trigger;

/** Ferme le dialogue (asChild sur un Button du pied : « Annuler »). */
export const DialogClose = DialogPrimitive.Close;

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /** Croix en haut à droite (défaut : true). Échap ferme dans tous les cas. */
  showClose?: boolean;
  /** Nom accessible de la croix (défaut : « Fermer »). */
  closeLabel?: string;
  /** Voile color/overlay derrière la carte (défaut : true). */
  showOverlay?: boolean;
  /**
   * md (défaut) : 440 px, une décision courte. lg : 960 px, un contenu riche (paiement, détail).
   * xl : 1200 px au plus, presque toute la fenêtre (comparatif, tableau). full : ancien nom de xl, gardé le temps
   * que le proto onboarding passe à xl (renommé le 21/10 : la fenêtre ne remplit pas l'écran).
   */
  size?: "md" | "lg" | "xl" | "full";
};

/** Largeur maximale de la carte ; elle garde 16 px de marge de chaque côté sur les petites fenêtres. */
const DIALOG_SIZES = { md: "max-w-110", lg: "max-w-240", xl: "max-w-300", full: "max-w-300" } as const;

/**
 * La carte du dialogue (Figma : 440 px en md, padding 24, écart 16, radius-2xl, shadow-lg), centrée sur le voile.
 * Focus piégé dedans ; Échap et la croix ferment ; le focus revient au déclencheur.
 */
export function DialogContent({
  showClose = true,
  closeLabel = "Fermer",
  showOverlay = true,
  size = "md",
  onOpenAutoFocus,
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      {showOverlay && <DialogPrimitive.Overlay className={overlayClass} />}
      <DialogPrimitive.Content
        // Radix ne pose pas aria-modal : la page derrière est inerte, on le dit aux lecteurs d'écran.
        aria-modal="true"
        onOpenAutoFocus={focusContentOnOpen(onOpenAutoFocus)}
        className={cn(
          "fixed top-1/2 left-1/2 z-modal flex w-[calc(100%_-_--spacing(8))] -translate-1/2 flex-col overflow-hidden rounded-3xl bg-popover text-popover-foreground [--color-background:var(--color-popover)] overlay-motion shadow-lg outline-none",
          // En sombre, l'ombre ne se voit plus sur le voile : un filet border (à l'extérieur, jamais recouvert par un fond intérieur) garde le bord de la carte.
          "dark:ring-1 dark:ring-border",
          DIALOG_SIZES[size],
          "max-h-[calc(100dvh_-_--spacing(8))]",
          "data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out",
          className,
        )}
        {...props}
      >
        {/* Plus haut que l'écran : le contenu défile dans la carte, la croix reste en place. */}
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-6">{children}</div>
        {showClose && (
          <DialogPrimitive.Close asChild>
            <IconButton
              variant="ghost"
              size="sm"
              aria-label={closeLabel}
              icon={<X />}
              className="absolute top-6 right-6"
            />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

/** La question (« Supprimer cette facture ? »). Relié au dialogue par aria-labelledby. Obligatoire. */
export function DialogTitle({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      // Place pour la croix (32 px + écart) : le titre ne passe jamais dessous.
      className={cn("pr-10 text-heading-md text-foreground", className)}
      {...props}
    >
      {frTypo(children)}
    </DialogPrimitive.Title>
  );
}

/** Une phrase qui explique ce que fait le dialogue. Reliée par aria-describedby. */
export function DialogDescription({
  className,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description className={cn("text-body-sm text-muted-foreground", className)} {...props}>
      {frTypo(children)}
    </DialogPrimitive.Description>
  );
}

/** Contenu libre : un Field, une liste courte. */
export function DialogBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-4", className)} {...props} />;
}

/** Les actions : Action Bar web, alignées à droite, l'action principale en dernier. */
export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <ActionBar platform="web" className={className} {...props} />;
}
