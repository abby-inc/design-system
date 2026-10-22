"use client";

import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { ActionBar } from "@/components/ui/action-bar";
import { IconButton } from "@/components/ui/icon-button";
import {
  useFocusReturn,
  overlayClass,
  useSheetPresentation,
  type Presentation,
} from "@/components/ui/overlay";
import { SheetContent, SheetFooter } from "@/components/ui/sheet";
import { cn, frTypo } from "@/lib/utils";

/** true quand la Dialog se rend en feuille du bas (mobile). */
const SheetModeContext = createContext(false);

type DialogProps = ComponentProps<typeof DialogPrimitive.Root> & {
  /**
   * auto (défaut) : carte centrée à partir de 640 px, feuille du bas en dessous (web et app).
   * dialog / sheet : forme imposée, quelle que soit la fenêtre (la doc s'en sert dans un cadre de téléphone).
   */
  presentation?: Presentation;
};

/**
 * Décision modale. Carte centrée sur ordinateur, feuille du bas sur mobile : la forme suit la fenêtre, l'API ne
 * change pas. Contrôlé (open / onOpenChange) ou piloté par DialogTrigger ; l'état ouvert survit au changement de
 * forme (fenêtre redimensionnée).
 */
export function Dialog({ presentation, ...props }: DialogProps) {
  const sheet = useSheetPresentation(presentation);
  return (
    <SheetModeContext value={sheet}>
      <DialogPrimitive.Root {...props} />
    </SheetModeContext>
  );
}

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
   * xl : 1200 px au plus, presque toute la fenêtre (comparatif, tableau).
   * Sans effet en feuille du bas (mobile) : la feuille prend la largeur de l'écran.
   */
  size?: "md" | "lg" | "xl";
  /** Forme feuille du bas : où la monter (défaut : body). La doc s'en sert pour l'ouvrir dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/** Largeur maximale de la carte ; elle garde 16 px de marge de chaque côté sur les petites fenêtres. */
const DIALOG_SIZES = { md: "max-w-110", lg: "max-w-240", xl: "max-w-300" } as const;

/**
 * La carte du dialogue (Figma : 440 px en md, padding 24, écart 16, radius-2xl, shadow-lg), centrée sur le voile.
 * Sur mobile, la feuille du bas de Sheet (16 px de marge intérieure, zone sûre, croix ronde).
 * Focus piégé dedans ; Échap et la croix ferment ; le focus revient à l'élément qui l'avait avant l'ouverture.
 */
export function DialogContent({
  showClose = true,
  closeLabel = "Fermer",
  showOverlay = true,
  size = "md",
  container,
  onOpenAutoFocus,
  onCloseAutoFocus,
  className,
  children,
  ...props
}: DialogContentProps) {
  const focus = useFocusReturn(onOpenAutoFocus, onCloseAutoFocus);
  const sheet = useContext(SheetModeContext);
  if (sheet) {
    return (
      <SheetContent
        side="bottom"
        container={container}
        showClose={showClose}
        closeLabel={closeLabel}
        showOverlay={showOverlay}
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
        className={className}
        {...props}
      >
        {children}
      </SheetContent>
    );
  }
  return (
    <DialogPrimitive.Portal>
      {showOverlay && <DialogPrimitive.Overlay className={overlayClass} />}
      <DialogPrimitive.Content
        // Radix ne pose pas aria-modal : la page derrière est inerte, on le dit aux lecteurs d'écran.
        aria-modal="true"
        onOpenAutoFocus={focus.onOpenAutoFocus}
        onCloseAutoFocus={focus.onCloseAutoFocus}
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

/** Les boutons un par un, fragments dépliés : un pied passé en <>…</> s'inverse aussi. */
function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child],
  );
}

/**
 * Les actions, écrites une fois dans l'ordre du web : « Annuler » d'abord, l'action principale en dernier.
 * Ordinateur : Action Bar web, alignée à droite (« Annuler » à gauche). Mobile : Action Bar app, pleine largeur,
 * les boutons remis dans l'autre ordre (dans le DOM, pas seulement à l'écran) : l'action principale en haut de la
 * pile, « Annuler » en bas, et Tab suit l'ordre visible.
 */
export function DialogFooter({ className, children, ...props }: ComponentProps<"div">) {
  return useContext(SheetModeContext) ? (
    <SheetFooter className={className} {...props}>
      {flatten(children).reverse()}
    </SheetFooter>
  ) : (
    <ActionBar platform="web" className={className} {...props}>
      {children}
    </ActionBar>
  );
}
