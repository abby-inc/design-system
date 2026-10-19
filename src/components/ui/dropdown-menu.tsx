"use client";

import { Children, createContext, isValidElement, useContext, useState, type ComponentProps, type ReactNode } from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import { menuItemVariants, menuPanel } from "@/components/ui/menu";
import { cn, frTypo } from "@/lib/utils";

/**
 * Mémoire des choix non contrôlés (defaultValue) : le contenu du menu est démonté à chaque fermeture, le choix
 * est donc gardé ici, au niveau du menu, et retrouvé à la réouverture (clé : le name du groupe, ou à défaut la
 * liste des valeurs de ses options, propre à chaque groupe et identique d'une ouverture à l'autre ; useId ne
 * convient pas : il change à chaque montage du menu).
 */
const RadioMemory = createContext<Map<string, string> | null>(null);

/** Liste ancrée sous son déclencheur, sur desktop : le menu d'actions d'un bouton. Contrôlé ou non (Radix). */
export function DropdownMenu(props: ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  const [memory] = useState(() => new Map<string, string>());
  return (
    <RadioMemory value={memory}>
      <DropdownMenuPrimitive.Root {...props} />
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

type DropdownMenuContentProps = ComponentProps<typeof DropdownMenuPrimitive.Content>;

/**
 * Le panneau (Figma : fond popover, bordure, shadow-md, radius-2xl, marge 8, 240 px au moins).
 * Hauteur max 320 puis défilement. Flèches pour parcourir, Entrée choisit, Échap ferme.
 */
export function DropdownMenuContent({
  align = "start",
  sideOffset = 4,
  collisionPadding = 8,
  className,
  ...props
}: DropdownMenuContentProps) {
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
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        menuItemVariants({ size }),
        tone === "destructive" &&
          "text-destructive data-highlighted:bg-destructive-soft data-highlighted:text-destructive-soft-foreground",
        className,
      )}
      {...props}
    >
      {icon && <ItemIcon size={size}>{icon}</ItemIcon>}
      <ItemText size={size} description={description}>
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
  return (
    <DropdownMenuPrimitive.RadioItem
      // Coche à 8 px du bord (12 en lg, comme le padding de la ligne).
      className={cn(menuItemVariants({ size }), size === "lg" ? "pr-10" : "pr-8", className)}
      {...props}
    >
      {icon && <ItemIcon size={size}>{icon}</ItemIcon>}
      <ItemText size={size} description={description}>
        {children}
      </ItemText>
      <DropdownMenuPrimitive.ItemIndicator className={cn("absolute inline-flex", size === "lg" ? "right-3" : "right-2")}>
        <Check aria-hidden />
      </DropdownMenuPrimitive.ItemIndicator>
    </DropdownMenuPrimitive.RadioItem>
  );
}
