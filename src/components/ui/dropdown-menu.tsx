"use client";

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { menuItemVariants, menuPanel } from "@/components/ui/menu";
import { overlaySheetClass, useSheetPresentation, type Presentation } from "@/components/ui/overlay";
import { cn, frTypo } from "@/lib/utils";

/**
 * Mémoire des choix non contrôlés (defaultValue) : le contenu du menu est démonté à chaque fermeture, le choix
 * est donc gardé ici, au niveau du menu, et retrouvé à la réouverture (clé : le name du groupe, ou à défaut la
 * liste des valeurs de ses options, propre à chaque groupe et identique d'une ouverture à l'autre ; useId ne
 * convient pas : il change à chaque montage du menu).
 */
const RadioMemory = createContext<Map<string, string> | null>(null);

/** Forme mobile (feuille d'actions) : de quoi fermer la feuille depuis son voile. null sur ordinateur. */
const SheetContext = createContext<{ close: () => void } | null>(null);

type DropdownMenuProps = ComponentProps<typeof DropdownMenuPrimitive.Root> & {
  /**
   * auto (défaut) : liste sous le bouton à partir de 640 px, feuille d'actions par le bas en dessous (web et app).
   * dialog / sheet : forme imposée (la doc s'en sert dans un cadre de téléphone). dialog = la liste sous le bouton.
   */
  presentation?: Presentation;
};

/**
 * Le menu d'actions d'un bouton : liste ancrée sous son déclencheur sur ordinateur, feuille d'actions par le bas
 * sur mobile. Même API dans les deux formes. Contrôlé (open / onOpenChange) ou non (defaultOpen).
 */
export function DropdownMenu({ presentation, open, defaultOpen, onOpenChange, modal, ...props }: DropdownMenuProps) {
  const [memory] = useState(() => new Map<string, string>());
  const sheet = useSheetPresentation(presentation);
  // L'état ouvert est tenu ici pour que le voile de la feuille puisse fermer, contrôlé ou non.
  const [inner, setInner] = useState(defaultOpen ?? false);
  const isOpen = open ?? inner;
  const setOpen = (next: boolean) => {
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };
  return (
    <RadioMemory value={memory}>
      <SheetContext value={sheet ? { close: () => setOpen(false) } : null}>
        {/* La feuille est toujours modale : la page derrière ne réagit plus. */}
        <DropdownMenuPrimitive.Root open={isOpen} onOpenChange={setOpen} modal={sheet || modal} {...props} />
      </SheetContext>
    </RadioMemory>
  );
}

type DropdownMenuRadioGroupProps = ComponentProps<typeof DropdownMenuPrimitive.RadioGroup> & {
  /** Valeur cochée au départ, sans state côté appelant (Radix ne connaît que value / onValueChange). */
  defaultValue?: string;
  /** Facultatif : clé de mémoire du choix. Sans name, chaque groupe a sa propre clé automatique. */
  name?: string;
};

/** Regroupe des DropdownMenuRadioItem : un seul choix, coché à droite. Contrôlé (value) ou non (defaultValue). */
export function DropdownMenuRadioGroup({
  value,
  defaultValue,
  onValueChange,
  name,
  ...props
}: DropdownMenuRadioGroupProps) {
  const key =
    name ??
    Children.toArray(props.children)
      .map((child) => (isValidElement<{ value?: string }>(child) ? child.props.value : ""))
      .join("|");
  const memory = useContext(RadioMemory);
  const [inner, setInner] = useState(() => memory?.get(key) ?? defaultValue);
  const controlled = value !== undefined;
  return (
    <DropdownMenuPrimitive.RadioGroup
      value={controlled ? value : inner}
      onValueChange={(next) => {
        if (!controlled) {
          setInner(next);
          memory?.set(key, next);
        }
        onValueChange?.(next);
      }}
      {...props}
    />
  );
}

/**
 * Le bouton qui ouvre le menu (asChild sur un Button ou un Icon Button).
 * Figma : ouvert au clic, il reste au repos, sans halo ; ouvert au clavier, il garde le halo tant que le menu est
 * ouvert (le focus est alors dans la liste). Échap rend le focus au déclencheur.
 */
export function DropdownMenuTrigger({
  className,
  onPointerDown,
  onKeyDown,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const [via, setVia] = useState<"pointer" | "keyboard">("pointer");
  return (
    <DropdownMenuPrimitive.Trigger
      data-via={via}
      onPointerDown={(event) => {
        setVia("pointer");
        onPointerDown?.(event);
      }}
      onKeyDown={(event) => {
        setVia("keyboard");
        onKeyDown?.(event);
      }}
      className={cn(
        "data-[state=open]:data-[via=keyboard]:ring-[3px] data-[state=open]:data-[via=keyboard]:ring-ring",
        className,
      )}
      {...props}
    />
  );
}

type DropdownMenuContentProps = ComponentProps<typeof DropdownMenuPrimitive.Content> & {
  /** Feuille d'actions (mobile) : titre facultatif en haut de la feuille, qui nomme aussi le menu. */
  sheetTitle?: ReactNode;
  /** Feuille d'actions (mobile) : libellé du bouton qui ferme sans rien choisir (défaut : « Annuler »). */
  cancelLabel?: string;
  /** Feuille d'actions (mobile) : où la monter (défaut : body). La doc s'en sert dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/**
 * Le panneau (Figma : fond popover, bordure, shadow-md, radius-2xl, marge 8, 240 px au moins).
 * Hauteur max 320 puis défilement. Flèches pour parcourir, Entrée choisit, Échap ferme.
 * Sur mobile, la feuille d'actions (DropdownMenuSheet).
 */
export function DropdownMenuContent({
  align = "start",
  sideOffset = 4,
  collisionPadding = 8,
  sheetTitle,
  cancelLabel = "Annuler",
  container,
  className,
  ...props
}: DropdownMenuContentProps) {
  const sheet = useContext(SheetContext);
  if (sheet) {
    return (
      <DropdownMenuSheet heading={sheetTitle} cancelLabel={cancelLabel} container={container} close={sheet.close} {...props} />
    );
  }
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...focusCheckedOnEntry}
        className={cn(
          menuPanel,
          "max-h-[min(--spacing(80),var(--radix-dropdown-menu-content-available-height))] max-w-80 min-w-60 overflow-y-auto",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

/**
 * La feuille d'actions (mobile, web et app) : la feuille du bas de Sheet (8 px des bords, radius-3xl, 480 px
 * centrée à partir de 640 px), un titre facultatif, les lignes de 52 px, puis « Annuler » (Button Secondary) au-dessus
 * de la zone sûre. C'est toujours le menu de Radix : rôle menu, flèches, saut par lettre, Entrée, Échap, focus rendu
 * au déclencheur ; un choix ferme la feuille. Le voile fait partie du panneau (un menu Radix n'a pas de voile) :
 * un appui dessus ferme. L'enveloppe de positionnement de Radix est neutralisée dans globals.css.
 */
function DropdownMenuSheet({
  heading,
  cancelLabel,
  container,
  close,
  children,
  onPointerDown,
  onClick,
  ...props
}: Omit<DropdownMenuContentProps, "sheetTitle" | "align" | "sideOffset" | "collisionPadding" | "className"> & {
  heading?: ReactNode;
  cancelLabel: string;
  close: () => void;
}) {
  const titleId = useId();
  // Appui commencé ET fini sur le voile : le doigt qui vient d'ouvrir la feuille ne la referme pas en se levant.
  const pressOnVeil = useRef(false);
  return (
    <DropdownMenuPrimitive.Portal container={container}>
      <DropdownMenuPrimitive.Content
        data-presentation="sheet"
        {...(heading ? { "aria-labelledby": titleId } : {})}
        {...focusCheckedOnEntry}
        onPointerDown={(event) => {
          pressOnVeil.current = event.target === event.currentTarget;
          onPointerDown?.(event);
        }}
        onClick={(event) => {
          if (pressOnVeil.current && event.target === event.currentTarget) close();
          onClick?.(event);
        }}
        // Le contenu est le voile (plein écran) ; la feuille est dedans.
        className={cn(overlaySheetClass, "group outline-none")}
        {...props}
      >
        <div
          className={cn(
            "absolute inset-x-2 bottom-2 flex max-h-[calc(100%_-_--spacing(4)_-_env(safe-area-inset-top))] flex-col overflow-hidden rounded-3xl bg-popover text-popover-foreground [--color-background:var(--color-popover)] shadow-lg",
            // En sombre, l'ombre ne se voit plus sur le voile : un filet border garde le bord de la feuille (comme Sheet).
            "dark:ring-1 dark:ring-border",
            // Tablette (640 px et plus, forme imposée) : 480 px, centrée, comme Sheet.
            "sm:mx-auto sm:max-w-120",
            "group-data-[state=open]:animate-sheet-bottom-in group-data-[state=closed]:animate-sheet-bottom-out",
          )}
        >
          {heading && (
            <DropdownMenuPrimitive.Label
              id={titleId}
              className="px-6 pt-5 pb-1 text-center text-label-md text-muted-foreground [overflow-wrap:anywhere]"
            >
              {frTypo(heading)}
            </DropdownMenuPrimitive.Label>
          )}
          <div className={cn("flex min-h-0 flex-col overflow-y-auto overscroll-contain px-2", heading ? "pt-1" : "pt-2")}>
            {children}
          </div>
          <div className="px-4 pt-2 pb-[max(--spacing(4),env(safe-area-inset-bottom))]">
            <DropdownMenuPrimitive.Item className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full")}>
              {cancelLabel}
            </DropdownMenuPrimitive.Item>
          </div>
        </div>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
}

/** Ligne de la feuille d'actions : 52 px, libellé en label-lg, icône de 20 px (la taille des lignes est ignorée). */
const sheetItemClass = "gap-3 rounded-xl px-4 py-4 text-label-lg [&_svg]:icon-lg";

/**
 * Ouvert au clavier, un menu de choix met le focus sur la ligne cochée plutôt que sur la première.
 * onEntryFocus existe sur le Menu de Radix (transmis par DropdownMenu.Content) mais n'est pas déclaré dans les
 * types de DropdownMenu : on le passe par une décomposition d'objet.
 */
const focusCheckedOnEntry = {
  onEntryFocus: (event: Event) => {
    const checked = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
      '[role="menuitemradio"][data-state="checked"]',
    );
    if (checked) {
      event.preventDefault();
      checked.focus();
    }
  },
} as object;

type Size = "sm" | "md" | "lg";

/** Décoration gauche : colonne de 20 px en md et lg (Figma), l'icône seule en sm. */
function ItemIcon({ size = "md", children }: { size?: Size; children: ReactNode }) {
  return <span className={cn("flex shrink-0 justify-center", size !== "sm" && "w-5")}>{children}</span>;
}

/** Ligne de texte d'une option : libellé, et une deuxième ligne facultative (12 px en sm et lg, 14 px en md, Figma). */
function ItemText({ size = "md", children, description }: { size?: Size; children: ReactNode; description?: ReactNode }) {
  return (
    // overflow-wrap:anywhere : un mot très long passe à la ligne au lieu de sortir du panneau.
    <span className="flex min-w-0 flex-1 flex-col [overflow-wrap:anywhere]">
      <span>{frTypo(children)}</span>
      {description && (
        <span className={cn("text-muted-foreground", size === "md" ? "text-body-sm" : "text-body-xs")}>
          {frTypo(description)}
        </span>
      )}
    </span>
  );
}

type DropdownMenuItemProps = ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  size?: Size;
  /** destructive : une action qui supprime ou annule (texte rouge, survol rouge pâle). */
  tone?: "neutral" | "destructive";
  /** Icône lucide à gauche (décoration gauche du Figma). */
  icon?: ReactNode;
  /** Deuxième ligne, en muted-foreground. */
  description?: ReactNode;
  /** Décoration droite : une icône, un raccourci. */
  trailing?: ReactNode;
};

/** Une action du menu. Entrée ou clic la lance et ferme le menu. */
export function DropdownMenuItem({
  size,
  tone = "neutral",
  icon,
  description,
  trailing,
  className,
  children,
  ...props
}: DropdownMenuItemProps) {
  const sheet = useContext(SheetContext) !== null;
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        menuItemVariants({ size }),
        sheet && sheetItemClass,
        tone === "destructive" &&
          "text-destructive data-highlighted:bg-destructive-soft data-highlighted:text-destructive-soft-foreground",
        className,
      )}
      {...props}
    >
      {icon && <ItemIcon size={sheet ? "lg" : size}>{icon}</ItemIcon>}
      <ItemText size={sheet ? "md" : size} description={description}>
        {children}
      </ItemText>
      {/* Décoration droite : même couleur que la ligne (Figma). */}
      {trailing && <span className="ml-auto flex shrink-0 items-center">{trailing}</span>}
    </DropdownMenuPrimitive.Item>
  );
}

type DropdownMenuRadioItemProps = ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  size?: Size;
  icon?: ReactNode;
  description?: ReactNode;
};

/** Un choix parmi plusieurs, dans un DropdownMenuRadioGroup : la ligne choisie porte la coche, sans changer de fond. */
export function DropdownMenuRadioItem({
  size,
  icon,
  description,
  className,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  const sheet = useContext(SheetContext) !== null;
  return (
    <DropdownMenuPrimitive.RadioItem
      // Coche à 8 px du bord (12 en lg, comme le padding de la ligne ; 16 dans la feuille d'actions).
      className={cn(
        menuItemVariants({ size }),
        sheet ? [sheetItemClass, "pr-12"] : size === "lg" ? "pr-10" : "pr-8",
        className,
      )}
      {...props}
    >
      {icon && <ItemIcon size={sheet ? "lg" : size}>{icon}</ItemIcon>}
      <ItemText size={sheet ? "md" : size} description={description}>
        {children}
      </ItemText>
      <DropdownMenuPrimitive.ItemIndicator
        className={cn("absolute inline-flex", sheet ? "right-4" : size === "lg" ? "right-3" : "right-2")}
      >
        <Check aria-hidden />
      </DropdownMenuPrimitive.ItemIndicator>
    </DropdownMenuPrimitive.RadioItem>
  );
}
