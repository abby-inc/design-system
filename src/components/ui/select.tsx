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
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { fieldTriggerClass, menuItemVariants, menuPanel } from "@/components/ui/menu";
import { ModalStack, ModalStackBody, ModalStackContent } from "@/components/ui/modal-stack";
import { fieldLabelText, overlaySheetClass, useListPresentation, type ListPresentation } from "@/components/ui/overlay";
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
   * auto (défaut) : liste sous le champ à partir de 640 px ; en dessous (web et app), feuille du bas jusqu'à 4 options,
   * Modal Stack plein écran au-delà. dialog / sheet / stack : forme imposée (la doc s'en sert dans un cadre de
   * téléphone). dialog = la liste sous le champ.
   */
  presentation?: ListPresentation;
  /** Feuille du bas et Modal Stack : titre. Par défaut, le libellé du champ (Label relié par id), sinon aria-label. */
  sheetTitle?: ReactNode;
  /** Feuille du bas et Modal Stack : où la monter (défaut : body). La doc s'en sert dans un cadre de téléphone. */
  container?: HTMLElement | null;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

/**
 * Choix d'une valeur dans une liste déroulante (plus de 5 options).
 * Clavier : Entrée, Espace ou flèche bas ouvrent ; flèches pour parcourir ; une lettre saute à l'option ; Échap ferme.
 * Sous 640 px, la liste s'ouvre en feuille du bas (SelectSheet) jusqu'à 4 options, en Modal Stack (SelectStack)
 * au-delà : le nombre de SelectItem enfants décide. Même API dans les trois formes.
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
  value: valueProp,
  defaultValue,
  onValueChange,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SelectProps) {
  const items = collectItems(children);
  const form = useListPresentation(presentation, items.length);
  // La valeur est tenue ici : la Modal Stack choisit hors du Select de Radix.
  const [innerValue, setInnerValue] = useState(defaultValue ?? "");
  const value = valueProp ?? innerValue;
  const changeValue = (next: string) => {
    if (valueProp === undefined) setInnerValue(next);
    onValueChange?.(next);
  };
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
    <SelectSheetContext value={form === "sheet"}>
      {/* Modal Stack : le Select de Radix reste fermé (il garde le champ, la valeur affichée et le champ de formulaire). */}
      <SelectPrimitive.Root
        open={form !== "stack" && isOpen}
        onOpenChange={setOpen}
        value={value}
        onValueChange={changeValue}
        {...props}
      >
        <SelectPrimitive.Trigger
          ref={triggerRef}
          id={id}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          {...(form === "stack" ? { "aria-expanded": isOpen, "aria-haspopup": "dialog" as const } : {})}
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
        {form === "sheet" ? (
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
      {form === "stack" && (
        <SelectStack
          open={isOpen}
          onOpenChange={setOpen}
          title={sheetTitle ?? fieldLabel ?? ariaLabel ?? placeholder}
          items={items}
          value={value}
          onValueChange={changeValue}
          container={container}
          triggerRef={triggerRef}
        />
      )}
    </SelectSheetContext>
  );
}

/** Une option de SelectStack : la valeur, et le libellé tel qu'affiché (drapeau, texte…). */
export type SelectStackItem = { value: string; label: ReactNode; disabled?: boolean; textValue?: string };

/** Les SelectItem enfants, à toute profondeur (fragments, listes) : leur nombre décide de la forme mobile. */
function collectItems(children: ReactNode): SelectStackItem[] {
  const items: SelectStackItem[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<SelectItemProps>(child)) return;
    const { value, children: label, disabled, textValue } = child.props;
    if (child.type === SelectItem) items.push({ value, label, disabled, textValue });
    else if (label) items.push(...collectItems(label));
  });
  return items;
}

/** Sans accents ni majuscules, pour le saut par lettre. */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * La liste longue du mobile (plus de 4 options, web et app) : une Modal Stack plein écran empilée, titrée par le
 * libellé du champ, croix « Fermer » à gauche, puis une ligne par option, sur une seule ligne, la choisie cochée à
 * droite. Rôle listbox (nommé par le titre) et options aria-selected ; flèches, Début, Fin, saut par lettre,
 * Entrée ou Espace choisit ; Échap ou la croix ferment. Le focus va sur l'option choisie à l'ouverture et revient au
 * champ à la fermeture ; un choix ferme la Modal Stack.
 * Exportée pour les champs qui gardent leur propre déclencheur (indicatif d'Input Phone).
 */
export function SelectStack({
  open,
  onOpenChange,
  title,
  items,
  value,
  onValueChange,
  container,
  triggerRef,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  items: SelectStackItem[];
  value: string;
  onValueChange: (value: string) => void;
  container?: HTMLElement | null;
  /** Le champ qui a ouvert la liste : le focus y revient à la fermeture (au toucher, il ne l'avait pas). */
  triggerRef: RefObject<HTMLElement | null>;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  // Une seule option dans l'ordre de tabulation : la dernière qui a eu le focus (au départ, la choisie).
  const [current, setCurrent] = useState<string | undefined>();
  const typeahead = useRef({ text: "", time: 0 });
  const enabled = items.filter((item) => !item.disabled);
  const tabStop = current ?? (enabled.some((item) => item.value === value) ? value : enabled[0]?.value);

  const optionNodes = () => [...(listRef.current?.querySelectorAll<HTMLElement>("[role=option]:not([aria-disabled])") ?? [])];

  function pick(next: string) {
    if (next !== value) onValueChange(next);
    onOpenChange(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const nodes = optionNodes();
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    let next: HTMLElement | undefined;
    if (event.key === "ArrowDown") next = nodes[Math.min(index + 1, nodes.length - 1)];
    else if (event.key === "ArrowUp") next = nodes[Math.max(index - 1, 0)];
    else if (event.key === "Home") next = nodes[0];
    else if (event.key === "End") next = nodes[nodes.length - 1];
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const chosen = nodes[index]?.dataset.value;
      if (chosen !== undefined) pick(chosen);
      return;
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Saut par lettre, comme le Select de Radix : les lettres tapées à la suite s'ajoutent (1 s).
      const now = Date.now();
      const search = (now - typeahead.current.time < 1000 ? typeahead.current.text : "") + normalize(event.key);
      typeahead.current = { text: search, time: now };
      next = nodes.find((node) => normalize(node.textContent ?? "").trim().startsWith(search));
    }
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    <ModalStack open={open} onOpenChange={onOpenChange}>
      <ModalStackContent
        title={title}
        container={container}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          setCurrent(undefined);
          const nodes = optionNodes();
          (nodes.find((node) => node.dataset.value === value) ?? nodes[0])?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          triggerRef.current?.focus({ preventScroll: true });
        }}
      >
        <ModalStackBody className="gap-0 px-2 pt-1">
          <ul
            ref={listRef}
            role="listbox"
            aria-label={typeof title === "string" ? title : undefined}
            onKeyDown={onKeyDown}
          >
            {items.map((item) => {
              const selected = item.value === value;
              return (
                <li
                  key={item.value}
                  role="option"
                  data-value={item.value}
                  aria-selected={selected}
                  aria-disabled={item.disabled || undefined}
                  tabIndex={item.value === tabStop ? 0 : -1}
                  onFocus={() => setCurrent(item.value)}
                  onClick={() => !item.disabled && pick(item.value)}
                  className={cn(
                    menuItemVariants({ size: "md" }),
                    listRowClass,
                    "hover:bg-popover-hover focus:bg-popover-hover",
                  )}
                >
                  <span className="min-w-0 truncate">{item.label}</span>
                  {selected && <Check aria-hidden className="absolute right-4" />}
                </li>
              );
            })}
          </ul>
        </ModalStackBody>
      </ModalStackContent>
    </ModalStack>
  );
}

/** Ligne de la feuille du bas et de la Modal Stack : 52 px, libellé en label-lg, place de la coche à droite. */
export const listRowClass = "gap-3 rounded-lg py-4 pr-12 pl-4 text-label-lg [&_svg]:icon-lg";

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
        sheet ? listRowClass : "pr-8",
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
