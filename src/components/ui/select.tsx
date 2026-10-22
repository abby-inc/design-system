"use client";

import { createContext, useContext, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { fieldTriggerClass, menuItemVariants, menuPanel } from "@/components/ui/menu";
import { fieldLabelText, overlaySheetClass, useSheetPresentation, type Presentation } from "@/components/ui/overlay";
import { cn, frTypo } from "@/lib/utils";

/** Forme mobile (feuille du bas) : les options passent en grandes lignes. false sur ordinateur. */
export const SelectSheetContext = createContext(false);

type SelectProps = Omit<ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  /** Texte gris quand rien n'est choisi : un exemple ou « Choisir… », jamais le libellé. */
  placeholder?: string;
  /** Valeur refusée : bordure et anneau rouges ; afficher un Hint qui dit quoi faire. */
  invalid?: boolean;
  /** Icône lucide-react à gauche du champ. */
  iconLeft?: ReactNode;
  /** Les options : <SelectItem value="…">Libellé</SelectItem>. */
  children: ReactNode;
  /**
   * auto (défaut) : liste sous le champ à partir de 640 px, feuille du bas en dessous (web et app).
   * dialog / sheet : forme imposée (la doc s'en sert dans un cadre de téléphone). dialog = la liste sous le champ.
   */
  presentation?: Presentation;
  /** Feuille du bas : titre en haut de la feuille. Par défaut, le libellé du champ (Label relié par id), sinon aria-label. */
  sheetTitle?: ReactNode;
  /** Feuille du bas : où la monter (défaut : body). La doc s'en sert dans un cadre de téléphone. */
  container?: HTMLElement | null;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

/**
 * Choix d'une valeur dans une liste déroulante (plus de 5 options).
 * Clavier : Entrée, Espace ou flèche bas ouvrent ; flèches pour parcourir ; une lettre saute à l'option ; Échap ferme.
 * Sous 640 px, la liste s'ouvre en feuille du bas (SelectSheet). Même API dans les deux formes.
 */
export function Select({
  placeholder = "Choisir…",
  invalid = false,
  iconLeft,
  children,
  presentation,
  sheetTitle,
  container,
  open,
  defaultOpen,
  onOpenChange,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SelectProps) {
  const sheet = useSheetPresentation(presentation);
  // L'état ouvert est tenu ici pour que le voile de la feuille puisse fermer, contrôlé ou non.
  const [inner, setInner] = useState(defaultOpen ?? false);
  const isOpen = open ?? inner;
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Titre de la feuille : le libellé du champ, lu à l'ouverture (le Label est rendu à côté, hors du Select).
  const [fieldLabel, setFieldLabel] = useState<string | undefined>();
  const setOpen = (next: boolean) => {
    if (next) setFieldLabel(fieldLabelText(triggerRef.current));
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };
  return (
    <SelectSheetContext value={sheet}>
      <SelectPrimitive.Root open={isOpen} onOpenChange={setOpen} {...props}>
        <SelectPrimitive.Trigger
          ref={triggerRef}
          id={id}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid || undefined}
          className={cn(fieldTriggerClass({ invalid }), className)}
        >
          <span className="flex min-w-0 items-center gap-[inherit]">
            {iconLeft}
            <span className="truncate">
              <SelectPrimitive.Value placeholder={placeholder} />
            </span>
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDown aria-hidden className="icon-sm" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        {sheet ? (
          <SelectSheet heading={sheetTitle ?? fieldLabel ?? ariaLabel} container={container} close={() => setOpen(false)}>
            {children}
          </SelectSheet>
        ) : (
          <SelectPrimitive.Portal>
            <SelectPrimitive.Content
              position="popper"
              sideOffset={4}
              className={cn(
                menuPanel,
                "max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) min-w-40",
              )}
            >
              <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        )}
      </SelectPrimitive.Root>
    </SelectSheetContext>
  );
}

/**
 * La feuille du bas (mobile, web et app) : la feuille de Sheet (8 px des bords, radius-3xl, 480 px centrée à partir
 * de 640 px), le titre (le libellé du champ), puis les options en lignes de 52 px, la choisie cochée. C'est toujours
 * le Select de Radix : rôle listbox nommé par le titre, options aria-selected, flèches, saut par lettre, Entrée,
 * Échap, focus sur l'option choisie à l'ouverture et rendu au champ à la fermeture ; un choix ferme la feuille.
 * Pas de bouton « Annuler » : choisir l'option déjà cochée ferme sans rien changer. Le voile fait partie du
 * panneau : un appui dessus ferme. L'enveloppe de positionnement de Radix est neutralisée dans globals.css.
 * Exportée pour les champs qui gardent leur propre déclencheur (indicatif d'Input Phone), avec SelectSheetContext.
 */
export function SelectSheet({
  heading,
  container,
  close,
  children,
}: {
  heading?: ReactNode;
  container?: HTMLElement | null;
  close: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  // Appui commencé ET fini sur le voile : le doigt qui vient d'ouvrir la feuille ne la referme pas en se levant.
  const pressOnVeil = useRef(false);
  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Content
        position="popper"
        data-presentation="sheet"
        {...(heading ? { "aria-labelledby": titleId } : {})}
        onPointerDown={(event) => {
          pressOnVeil.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressOnVeil.current && event.target === event.currentTarget) close();
        }}
        // Le contenu est le voile (plein écran) ; la feuille est dedans.
        className={cn(overlaySheetClass, "group outline-none")}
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
            // aria-hidden : le titre nomme la liste (aria-labelledby), il n'est pas lu une deuxième fois comme ligne.
            <div
              id={titleId}
              aria-hidden
              className="px-6 pt-5 pb-1 text-center text-label-md text-muted-foreground [overflow-wrap:anywhere]"
            >
              {frTypo(heading)}
            </div>
          )}
          <SelectPrimitive.Viewport
            className={cn(
              "min-h-0 overscroll-contain px-2 pb-[max(--spacing(2),env(safe-area-inset-bottom))]",
              heading ? "pt-1" : "pt-2",
            )}
          >
            {children}
          </SelectPrimitive.Viewport>
        </div>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item> & {
  size?: "sm" | "md" | "lg";
};

/**
 * Une option de Select : ligne Dropdown Menu, coche à droite quand elle est choisie.
 * Dans la feuille du bas : 52 px, libellé en label-lg (la taille est ignorée), coche à 16 px du bord.
 */
export function SelectItem({ size, className, children, ...props }: SelectItemProps) {
  const sheet = useContext(SelectSheetContext);
  return (
    <SelectPrimitive.Item
      className={cn(
        menuItemVariants({ size }),
        sheet ? "gap-3 rounded-lg py-4 pr-12 pl-4 text-label-lg [&_svg]:icon-lg" : "pr-8",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className={cn("absolute inline-flex", sheet ? "right-4" : "right-2")}>
        <Check aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
