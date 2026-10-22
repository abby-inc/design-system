"use client";

import { createContext, useContext, type ComponentProps } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { useFocusReturn, overlaySheetClass } from "@/components/ui/overlay";
import { IconButton } from "@/components/ui/icon-button";
import { cn, frTypo } from "@/lib/utils";

type Side = "bottom" | "right";

const SheetSideContext = createContext<Side>("bottom");

/** Panneau complémentaire, sur Radix Dialog. Contrôlé (open / onOpenChange) ou piloté par SheetTrigger. */
export const Sheet = DialogPrimitive.Root;

/** L'élément qui ouvre la feuille (asChild sur un Button). Le focus y revient à la fermeture. */
export const SheetTrigger = DialogPrimitive.Trigger;

/** Ferme la feuille (asChild sur un Button du pied). */
export const SheetClose = DialogPrimitive.Close;

type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /**
   * bottom (défaut) : feuille flottante par le bas, sur mobile (web et app).
   * right : panneau flottant à droite, pleine hauteur, sur desktop.
   */
  side?: Side;
  /** Croix en haut à droite (défaut : true). Échap ferme dans tous les cas. */
  showClose?: boolean;
  /** Nom accessible de la croix (défaut : « Fermer »). */
  closeLabel?: string;
  /** Voile color/overlay derrière la feuille (défaut : true). */
  showOverlay?: boolean;
  /** Où monter la feuille (défaut : body). La doc s'en sert pour l'ouvrir dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/**
 * La feuille (Figma : 8 px des bords, radius-3xl, shadow-lg, fond background).
 * bottom : padding 24 en haut, 16 sur les côtés, zone sûre en bas ; right : 440 px, padding 24.
 * Le contenu défile si besoin ; le pied (SheetFooter) reste collé en bas.
 */
export function SheetContent({
  side = "bottom",
  showClose = true,
  closeLabel = "Fermer",
  showOverlay = true,
  container,
  onOpenAutoFocus,
  onCloseAutoFocus,
  className,
  children,
  ...props
}: SheetContentProps) {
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
          "fixed z-modal flex flex-col overflow-hidden rounded-3xl bg-popover text-popover-foreground [--color-background:var(--color-popover)] overlay-motion shadow-lg outline-none",
          // En sombre, l'ombre ne se voit plus sur le voile : un filet border (à l'extérieur, jamais recouvert par un fond intérieur) garde le bord de la feuille.
          "dark:ring-1 dark:ring-border",
          side === "bottom"
            ? [
                // Monte par le bas ; jamais plus haute que l'écran (encoche comprise).
                "inset-x-2 bottom-2 max-h-[calc(100dvh_-_--spacing(4)_-_env(safe-area-inset-top))]",
                // Tablette (640 px et plus) : 480 px de large, centrée, comme iPadOS (décision du 21/10).
                "sm:mx-auto sm:max-w-120",
                "data-[state=open]:animate-sheet-bottom-in data-[state=closed]:animate-sheet-bottom-out",
              ]
            : [
                "top-2 right-2 bottom-2 w-[calc(100%_-_--spacing(4))] max-w-110",
                "data-[state=open]:animate-sheet-right-in data-[state=closed]:animate-sheet-right-out",
              ],
          className,
        )}
        {...props}
      >
        {/* Le contenu défile ; la croix reste en place, le pied (sticky) reste collé en bas. */}
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain",
            side === "bottom"
              ? // Sans pied, la zone sûre (barre d'accueil) est réservée sous le contenu ; avec pied, c'est lui qui la porte.
                "px-4 pt-6 pb-[max(--spacing(2),env(safe-area-inset-bottom))] has-data-[slot=sheet-footer]:pb-0"
              : "p-6 has-data-[slot=sheet-footer]:pb-0",
          )}
        >
          <SheetSideContext value={side}>{children}</SheetSideContext>
        </div>
        {showClose && (
          <DialogPrimitive.Close asChild>
            <IconButton
              // Mobile : bouton rond Secondary à 16 px des bords ; desktop : Ghost à 24 px, comme Dialog.
              variant={side === "bottom" ? "secondary" : "ghost"}
              size="sm"
              aria-label={closeLabel}
              icon={<X />}
              className={cn(
                "absolute",
                side === "bottom"
                  ? "top-4 right-4 before:absolute before:-inset-1.5"
                  : "top-6 right-6",
              )}
            />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

/** Titre court. Relié à la feuille par aria-labelledby. Obligatoire. */
export function SheetTitle({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      // Place pour la croix : le titre ne passe jamais dessous.
      className={cn("pr-10 text-heading-md text-foreground", className)}
      {...props}
    >
      {frTypo(children)}
    </DialogPrimitive.Title>
  );
}

/** Une phrase qui explique. Reliée par aria-describedby. */
export function SheetDescription({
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

/** Contenu libre : des Item, un Field. Sur desktop, il prend la hauteur restante. */
export function SheetBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-1 flex-col gap-4", className)} {...props} />;
}

/**
 * Les actions, collées en bas pendant que le contenu défile.
 * bottom : Action Bar app (pleine largeur, l'action principale en premier, zone sûre).
 * right : Action Bar web (alignée à droite, l'action principale en dernier).
 */
export function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  const side = useContext(SheetSideContext);
  return side === "bottom" ? (
    // pt-2 : 24 px entre le corps et les boutons, comme le Figma (écart 16 + 8).
    <ActionBar data-slot="sheet-footer" platform="app" className={cn("-mx-4 mt-auto pt-2", className)} {...props} />
  ) : (
    <ActionBar
      data-slot="sheet-footer"
      platform="web"
      // z-sticky : au-dessus du contenu qui défile dessous ; pt-6 : 40 px avec l'écart, comme le Figma.
      className={cn("sticky bottom-0 z-sticky -mx-6 mt-auto bg-background px-6 pt-6 pb-6", className)}
      {...props}
    />
  );
}
