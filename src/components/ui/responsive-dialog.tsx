"use client";

import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  useContext,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { DialogBody, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { SheetBody, SheetContent, SheetDescription, SheetFooter, SheetTitle } from "@/components/ui/sheet";

type Mode = "dialog" | "sheet";

const ModeContext = createContext<Mode>("dialog");

// Point de rupture md du DS (--breakpoint-md, 768 px) : passage du mobile au desktop.
const DESKTOP_QUERY = "(min-width: 48rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Desktop au rendu serveur : la surcouche est fermée à ce moment-là, la forme se règle avant l'ouverture. */
function useDesktop() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP_QUERY).matches, () => true);
}

type ResponsiveDialogProps = ComponentProps<typeof DialogPrimitive.Root> & {
  /**
   * Impose une forme. Par défaut, Dialog à partir de md (768 px), Sheet par le bas en dessous.
   * La doc s'en sert pour montrer la forme mobile dans un cadre de téléphone.
   */
  mode?: Mode;
};

/**
 * Une décision bloquante qui choisit sa forme : Dialog centré sur desktop, Sheet par le bas sur mobile.
 * Même API que Dialog. Contrôlé (open / onOpenChange) ou piloté par ResponsiveDialogTrigger ; l'état ouvert
 * survit au passage d'une forme à l'autre (fenêtre redimensionnée).
 */
export function ResponsiveDialog({ mode, ...props }: ResponsiveDialogProps) {
  const desktop = useDesktop();
  return (
    <ModeContext value={mode ?? (desktop ? "dialog" : "sheet")}>
      <DialogPrimitive.Root {...props} />
    </ModeContext>
  );
}

/** L'élément qui ouvre la surcouche (asChild sur un Button). Le focus y revient à la fermeture. */
export const ResponsiveDialogTrigger = DialogPrimitive.Trigger;

/** Ferme la surcouche (asChild sur un Button du pied : « Annuler »). */
export const ResponsiveDialogClose = DialogPrimitive.Close;

type ResponsiveDialogContentProps = ComponentProps<typeof DialogPrimitive.Content> & {
  /** Croix en haut à droite (défaut : true). Échap ferme dans tous les cas. */
  showClose?: boolean;
  /** Nom accessible de la croix (défaut : « Fermer »). */
  closeLabel?: string;
  /** Voile color/overlay derrière la surcouche (défaut : true). */
  showOverlay?: boolean;
  /** Forme mobile : où monter la feuille (défaut : body). La doc s'en sert pour l'ouvrir dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/** La carte (Dialog, 440 px) ou la feuille par le bas (Sheet), selon la forme. */
export function ResponsiveDialogContent({ container, ...props }: ResponsiveDialogContentProps) {
  return useContext(ModeContext) === "sheet" ? (
    <SheetContent side="bottom" container={container} {...props} />
  ) : (
    <DialogContent {...props} />
  );
}

/** La question (« Quitter sans enregistrer ? »). Reliée par aria-labelledby. Obligatoire. */
export function ResponsiveDialogTitle(props: ComponentProps<typeof DialogPrimitive.Title>) {
  return useContext(ModeContext) === "sheet" ? <SheetTitle {...props} /> : <DialogTitle {...props} />;
}

/** Une phrase qui explique la conséquence. Reliée par aria-describedby. */
export function ResponsiveDialogDescription(props: ComponentProps<typeof DialogPrimitive.Description>) {
  return useContext(ModeContext) === "sheet" ? <SheetDescription {...props} /> : <DialogDescription {...props} />;
}

/** Contenu libre : un Field, une liste courte. */
export function ResponsiveDialogBody(props: ComponentProps<"div">) {
  return useContext(ModeContext) === "sheet" ? <SheetBody {...props} /> : <DialogBody {...props} />;
}

/** Les boutons un par un, fragments dépliés : un pied passé en <>…</> s'inverse aussi. */
function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child],
  );
}

/**
 * Les actions, écrites une fois dans l'ordre du web : l'action principale en dernier.
 * Desktop : Action Bar web, alignée à droite. Mobile : Action Bar app, pleine largeur, les boutons sont
 * remis dans l'autre ordre (dans le DOM, pas seulement à l'écran) : l'action principale passe en haut de la
 * pile et Tab suit l'ordre visible.
 */
export function ResponsiveDialogFooter({ children, ...props }: ComponentProps<"div">) {
  return useContext(ModeContext) === "sheet" ? (
    <SheetFooter {...props}>{flatten(children).reverse()}</SheetFooter>
  ) : (
    <DialogFooter {...props}>{children}</DialogFooter>
  );
}
