"use client";

import type { ComponentProps, ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { useFocusReturn, overlaySheetClass } from "@/components/ui/overlay";
import { IconButton } from "@/components/ui/icon-button";
import { NavigationHeader } from "@/components/ui/navigation-header";
import { cn, frTypo } from "@/lib/utils";

/**
 * Modale du mobile (app et web), montée par le bas, presque plein écran. Sur Radix Dialog : une seconde
 * Modal Stack ouverte depuis la première s'empile par-dessus ; Échap ou la croix ferment la plus haute.
 */
export const ModalStack = DialogPrimitive.Root;

/** L'élément qui ouvre la modale (asChild sur un Button ou une ligne). Le focus y revient à la fermeture. */
export const ModalStackTrigger = DialogPrimitive.Trigger;

/** Ferme la modale (asChild sur un Button du pied, ou une ligne de liste qui valide un choix). */
export const ModalStackClose = DialogPrimitive.Close;

type ModalStackContentProps = Omit<ComponentProps<typeof DialogPrimitive.Content>, "title"> & {
  /** Titre de la tâche (« Choisir votre greffe »), centré dans l'en-tête et annoncé à l'ouverture. */
  title: ReactNode;
  /** Nom accessible de la croix (défaut : « Fermer »). */
  closeLabel?: string;
  /** Voile color/overlay derrière (défaut : true). */
  showOverlay?: boolean;
  /** Où monter la modale (défaut : body). La doc s'en sert pour l'ouvrir dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/**
 * La modale (Figma : fond background, radius-2xl en haut, padding 12 en haut), collée au bas de l'écran et
 * arrêtée 12 px sous la zone sûre du haut. En-tête Navigation Header stack (croix à gauche, titre centré),
 * puis ModalStackBody qui défile, puis ModalStackFooter facultatif.
 */
export function ModalStackContent({
  title,
  closeLabel = "Fermer",
  showOverlay = true,
  container,
  onOpenAutoFocus,
  onCloseAutoFocus,
  className,
  children,
  ...props
}: ModalStackContentProps) {
  const focus = useFocusReturn(onOpenAutoFocus, onCloseAutoFocus);
  return (
    <DialogPrimitive.Portal container={container}>
      {showOverlay && <DialogPrimitive.Overlay className={overlaySheetClass} />}
      <DialogPrimitive.Content
        // Radix ne pose pas aria-modal : la page derrière est inerte, on le dit aux lecteurs d'écran.
        aria-modal="true"
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={focus.onCloseAutoFocus}
        className={cn(
          "fixed inset-x-0 bottom-0 z-modal flex flex-col overflow-hidden rounded-t-3xl bg-popover text-popover-foreground [--color-background:var(--color-popover)] overlay-motion pt-3 shadow-lg outline-none",
          "top-[calc(env(safe-area-inset-top)_+_--spacing(3))]",
          // Tablette (640 px et plus) : 480 px de large, centrée, comme les feuilles (décision du 21/10).
          "sm:mx-auto sm:max-w-120",
          // En sombre, l'ombre ne se voit plus sur le voile : un filet border (à l'extérieur, jamais recouvert par un fond intérieur) garde le bord.
          "dark:ring-1 dark:ring-border",
          "data-[state=open]:animate-sheet-bottom-in data-[state=closed]:animate-sheet-bottom-out",
          className,
        )}
        {...props}
      >
        <NavigationHeader
          type="stack"
          compact
          as="h2"
          // L'en-tête n'est pas en haut de l'écran : pas de zone sûre ici, la modale s'arrête déjà dessous.
          className="pt-2"
          title={
            <DialogPrimitive.Title asChild>
              <span>{frTypo(title)}</span>
            </DialogPrimitive.Title>
          }
          leading={
            <DialogPrimitive.Close asChild>
              <IconButton variant="secondary" size="sm" aria-label={closeLabel} icon={<X />} />
            </DialogPrimitive.Close>
          }
        />
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

/** Une phrase qui explique, lue après le titre (aria-describedby). Facultative : visible ou en sr-only. */
export function ModalStackDescription({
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

/**
 * Le contenu (⮑ Content du Figma : padding 16, écart 16) : recherche et liste, formulaire. Il défile ;
 * sans pied, il réserve la zone sûre du bas (barre d'accueil).
 */
export function ModalStackBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4",
        "pb-[max(--spacing(4),env(safe-area-inset-bottom))] [&:has(+[data-slot=modal-stack-footer])]:pb-4",
        className,
      )}
      {...props}
    />
  );
}

/** Les actions : Action Bar app (pleine largeur, l'action principale en premier), au-dessus de la zone sûre. */
export function ModalStackFooter({ className, ...props }: ComponentProps<"div">) {
  return <ActionBar data-slot="modal-stack-footer" platform="app" sticky={false} className={className} {...props} />;
}
