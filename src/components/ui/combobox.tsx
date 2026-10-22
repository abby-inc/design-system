"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { focusRing, focusWithinTrigger, focusWithinTriggerDestructive } from "@/components/ui/focus";
import { fieldTriggerClass, menuItemVariants, menuPanel } from "@/components/ui/menu";
import { ModalStack, ModalStackContent, ModalStackFooter } from "@/components/ui/modal-stack";
import { fieldLabelText, overlaySheetClass, useListPresentation, type ListPresentation } from "@/components/ui/overlay";
import { listRowClass } from "@/components/ui/select";
import { cn, frTypo } from "@/lib/utils";

export type ComboboxOption = { value: string; label: string; disabled?: boolean };

/** Sans accents ni majuscules : « Ile » trouve « Île-de-France ». */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Liste filtrable du panneau : champ « Rechercher » en tête (Dropdown Menu Search = True),
 * puis les options. Modèle combobox de l'ARIA : le focus reste dans la recherche,
 * les flèches déplacent l'option active, Entrée la choisit.
 * Dans la feuille du bas et la Modal Stack (mobile) : recherche en 16 px (iOS ne zoome pas), lignes de 52 px, la
 * liste remplit la surcouche. Modal Stack : une option tient sur une ligne.
 */
function OptionList({
  options,
  isSelected,
  onPick,
  searchPlaceholder,
  emptyText,
  multiple,
  label,
  form = "dialog",
}: {
  label?: string;
  form?: ListForm;
  options: ComboboxOption[];
  isSelected: (value: string) => boolean;
  onPick: (value: string) => void;
  searchPlaceholder: string;
  emptyText: string;
  multiple: boolean;
}) {
  const listId = useId();
  const sheet = form !== "dialog";
  const [query, setQuery] = useState("");
  // À l'ouverture, l'option active est celle déjà choisie (sinon la première).
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((option) => isSelected(option.value))));
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return q ? options.filter((option) => normalize(option.label).includes(q)) : options;
  }, [options, query]);

  const enabled = filtered.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index >= 0);
  const activeIndex = enabled.includes(active) ? active : (enabled[0] ?? -1);

  function move(step: number) {
    if (!enabled.length) return;
    const position = enabled.indexOf(activeIndex);
    const next = enabled[(position + step + enabled.length) % enabled.length];
    setActive(next);
    listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const next = event.key === "Home" ? enabled[0] : enabled[enabled.length - 1];
      if (next !== undefined) setActive(next);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[activeIndex];
      if (option) onPick(option.value);
    }
  }

  return (
    <div className={cn("flex flex-col gap-1", sheet && "min-h-0 flex-1")}>
      <div
        className={cn(
          "flex items-center text-muted-foreground",
          sheet ? "mx-2 gap-3 border-b border-border px-4 py-3" : "gap-2 px-2 py-1.5",
        )}
      >
        <Search aria-hidden className={cn("shrink-0", sheet ? "icon-lg" : "icon-sm")} />
        <input
          autoFocus
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground",
            sheet ? "text-body-md" : "text-body-xs",
          )}
        />
      </div>
      {/* Hors de la liste : annoncé par les lecteurs d'écran quand la recherche ne trouve rien. */}
      <p
        role="status"
        className={cn(
          "text-body-sm text-muted-foreground",
          sheet ? "px-6 py-4" : "px-2 py-2",
          filtered.length > 0 && "sr-only",
        )}
      >
        {filtered.length === 0 ? emptyText : ""}
      </p>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple || undefined}
        className={cn(
          sheet ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-2" : "max-h-64 overflow-y-auto",
          filtered.length === 0 && "hidden",
        )}
      >
        {filtered.map((option, index) => {
          const selected = isSelected(option.value);
          return (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              data-index={index}
              role="option"
              aria-selected={selected}
              aria-disabled={option.disabled || undefined}
              data-highlighted={index === activeIndex ? "" : undefined}
              // mousedown : choisir sans faire perdre le focus à la recherche.
              onMouseDown={(event) => {
                event.preventDefault();
                if (!option.disabled) onPick(option.value);
              }}
              onMouseMove={() => !option.disabled && setActive(index)}
              className={cn(menuItemVariants({ size: "md" }), sheet ? listRowClass : "pr-8")}
            >
              <span className={form === "sheet" ? "[overflow-wrap:anywhere]" : "min-w-0 truncate"}>{option.label}</span>
              {selected && <Check aria-hidden className={cn("absolute", sheet ? "right-4" : "right-2")} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type ListForm = ReturnType<typeof useListPresentation>;

/**
 * Le panneau de la liste. Ordinateur : sous le champ, à sa largeur. Mobile (feuille du bas, web et app) : la
 * feuille de Sheet (8 px des bords, radius-3xl, 480 px centrée à partir de 640 px), de hauteur fixe pour ne pas
 * sauter pendant la recherche, avec le titre (le libellé du champ), la recherche puis la liste ; un pied facultatif
 * (Multi Combobox : « Valider »). La surcouche est un dialog nommé par le titre ; le voile fait partie du panneau :
 * un appui dessus ferme. Liste longue (plus de 4 options, mobile) : une Modal Stack plein écran empilée, titrée par le
 * libellé du champ, croix « Fermer », recherche en haut, la liste dessous, le pied facultatif. Dans toutes les formes,
 * le focus revient au champ à la fermeture.
 */
function ComboboxPanel({
  form,
  open,
  heading,
  container,
  close,
  triggerRef,
  keepFocus = false,
  footer,
  children,
}: {
  form: ListForm;
  open: boolean;
  heading?: ReactNode;
  container?: HTMLElement | null;
  close: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  /** Multi Combobox : le focus n'est pas déplacé par la surcouche à l'ouverture (la recherche le prend). */
  keepFocus?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  // Appui commencé ET fini sur le voile : le doigt qui vient d'ouvrir la feuille ne la referme pas en se levant.
  const pressOnVeil = useRef(false);
  const focus = {
    onOpenAutoFocus: keepFocus ? (event: Event) => event.preventDefault() : undefined,
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      triggerRef.current?.focus();
    },
  };
  if (form === "stack") {
    return (
      <ModalStack open={open} onOpenChange={(next) => !next && close()}>
        <ModalStackContent
          title={heading ?? ""}
          container={container}
          // La recherche prend le focus (autoFocus) : la surcouche ne le déplace pas.
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={focus.onCloseAutoFocus}
        >
          <div className={cn("flex min-h-0 flex-1 flex-col pt-1", !footer && "pb-[max(--spacing(2),env(safe-area-inset-bottom))]")}>
            {children}
          </div>
          {footer && <ModalStackFooter>{footer}</ModalStackFooter>}
        </ModalStackContent>
      </ModalStack>
    );
  }
  if (form === "dialog") {
    return (
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className={cn(menuPanel, "w-(--radix-popover-trigger-width) min-w-56")}
          {...focus}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    );
  }
  return (
    <Popover.Portal container={container}>
      <Popover.Content
        data-presentation="sheet"
        aria-modal
        {...(heading ? { "aria-labelledby": titleId } : {})}
        {...focus}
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
            "absolute inset-x-2 top-[calc(--spacing(12)_+_env(safe-area-inset-top))] bottom-2 flex flex-col overflow-hidden rounded-3xl bg-popover pt-2 text-popover-foreground [--color-background:var(--color-popover)] shadow-lg",
            // En sombre, l'ombre ne se voit plus sur le voile : un filet border garde le bord de la feuille (comme Sheet).
            "dark:ring-1 dark:ring-border",
            // Tablette (640 px et plus, forme imposée) : 480 px, centrée, comme Sheet.
            "sm:mx-auto sm:max-w-120",
            "group-data-[state=open]:animate-sheet-bottom-in group-data-[state=closed]:animate-sheet-bottom-out",
            !footer && "pb-[max(--spacing(2),env(safe-area-inset-bottom))]",
          )}
        >
          {heading && (
            <p
              id={titleId}
              className="px-6 pt-3 pb-1 text-center text-label-md text-muted-foreground [overflow-wrap:anywhere]"
            >
              {frTypo(heading)}
            </p>
          )}
          {children}
          {footer && (
            <div className="border-t border-border px-4 pt-3 pb-[max(--spacing(4),env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </div>
      </Popover.Content>
    </Popover.Portal>
  );
}

type CommonProps = {
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  invalid?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  /**
   * auto (défaut) : liste sous le champ à partir de 640 px ; en dessous (web et app), feuille du bas jusqu'à 4 options,
   * Modal Stack plein écran au-delà. dialog / sheet / stack : forme imposée (la doc s'en sert dans un cadre de
   * téléphone). dialog = la liste sous le champ.
   */
  presentation?: ListPresentation;
  /** Feuille du bas et Modal Stack : titre. Par défaut, le libellé du champ (Label relié par id), sinon aria-label. */
  sheetTitle?: ReactNode;
  /** Feuille du bas et Modal Stack : où les monter (défaut : body). La doc s'en sert dans un cadre de téléphone. */
  container?: HTMLElement | null;
};

/**
 * Ouverture commune : forme (liste, feuille ou Modal Stack, selon le nombre d'options), état ouvert, et titre de la
 * surcouche lu à l'ouverture dans le Label du champ.
 */
function useComboboxSheet(presentation: ListPresentation | undefined, count: number) {
  const form = useListPresentation(presentation, count);
  const [open, setOpenState] = useState(false);
  const [fieldLabel, setFieldLabel] = useState<string | undefined>();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const setOpen = (next: boolean) => {
    if (next) setFieldLabel(fieldLabelText(triggerRef.current));
    setOpenState(next);
  };
  // Modal Stack : le Popover reste fermé (il garde le champ) ; aria-expanded suit la Modal Stack.
  const triggerState = form === "stack" ? { "aria-expanded": open, "aria-haspopup": "dialog" as const } : {};
  return { form, sheet: form === "sheet", open, setOpen, fieldLabel, triggerRef, triggerState };
}

type ComboboxProps = CommonProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Nom du champ dans un formulaire : la valeur part dans un champ caché. */
  name?: string;
};

/**
 * Choix d'une valeur dans une longue liste, avec recherche (au-delà d'environ 10 options).
 * Sous 640 px, la liste s'ouvre en feuille du bas jusqu'à 4 options, en Modal Stack au-delà, recherche en tête.
 * Même API dans les trois formes.
 */
export function Combobox({
  options,
  placeholder = "Choisir…",
  searchPlaceholder = "Rechercher",
  emptyText = "Aucun résultat",
  invalid = false,
  disabled,
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  presentation,
  sheetTitle,
  container,
}: ComboboxProps) {
  const { form, sheet, open, setOpen, fieldLabel, triggerRef, triggerState } = useComboboxSheet(presentation, options.length);
  const [inner, setInner] = useState(defaultValue ?? "");
  const value = valueProp ?? inner;
  const current = options.find((option) => option.value === value);
  const heading = sheetTitle ?? fieldLabel ?? ariaLabel;

  return (
    // La feuille est toujours modale : la page derrière ne réagit plus.
    <Popover.Root open={form !== "stack" && open} onOpenChange={setOpen} modal={sheet}>
      <Popover.Trigger
        ref={triggerRef}
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        aria-haspopup="listbox"
        {...triggerState}
        data-placeholder={current ? undefined : ""}
        className={cn(fieldTriggerClass({ invalid }), className)}
      >
        <span className="truncate">{current?.label ?? placeholder}</span>
        <ChevronsUpDown aria-hidden className="icon-sm" />
      </Popover.Trigger>
      {name && <input type="hidden" name={name} value={value} />}
      <ComboboxPanel form={form} open={open} heading={heading} container={container} close={() => setOpen(false)} triggerRef={triggerRef}>
        <OptionList
          options={options}
          isSelected={(v) => v === value}
          onPick={(v) => {
            if (valueProp === undefined) setInner(v);
            onValueChange?.(v);
            setOpen(false);
          }}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          multiple={false}
          label={ariaLabel ?? fieldLabel}
          form={form}
        />
      </ComboboxPanel>
    </Popover.Root>
  );
}

// Même taille et rayon qu'Input (md : 42 px), marges verticales réduites pour les tags ;
// à droite, la place du chevron, qui reste en haut (centré sur la première ligne) même sur plusieurs lignes.
const multiFrame = "min-h-10.5 gap-2 rounded-2xl py-2 pr-10 pl-4 text-body-sm";
const chevronPlace = "top-3.25 right-4";

type MultiComboboxProps = CommonProps & {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  name?: string;
  /** Feuille du bas : libellé du bouton qui ferme la feuille une fois les choix faits (défaut : « Valider »). */
  doneLabel?: string;
};

/**
 * Plusieurs choix dans une longue liste : les choix retenus s'affichent en tags dans le champ.
 * Sous 640 px, feuille du bas (jusqu'à 4 options) ou Modal Stack (au-delà) : recherche, liste qui reste ouverte,
 * puis « Valider » qui ferme.
 */
export function MultiCombobox({
  options,
  placeholder = "Choisir…",
  searchPlaceholder = "Rechercher",
  emptyText = "Aucun résultat",
  invalid = false,
  disabled,
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  presentation,
  sheetTitle,
  container,
  doneLabel = "Valider",
}: MultiComboboxProps) {
  const { form, sheet, open, setOpen, fieldLabel, triggerRef, triggerState } = useComboboxSheet(presentation, options.length);
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const value = valueProp ?? inner;
  const heading = sheetTitle ?? fieldLabel ?? ariaLabel;

  function update(next: string[]) {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  }

  const chosen = value.map((v) => options.find((option) => option.value === v)).filter(Boolean) as ComboboxOption[];

  return (
    <Popover.Root open={form !== "stack" && open} onOpenChange={setOpen} modal={sheet}>
      <Popover.Anchor asChild>
        <div
          className={cn(
            "relative flex w-full min-w-0 flex-wrap items-center bg-background text-foreground inset-ring inset-ring-input hover:inset-ring-input-hover",
            // Anneau du cadre seulement quand le déclencheur a le focus clavier ; la croix d'un tag a le sien.
            focusWithinTrigger,
            invalid && ["inset-ring-destructive hover:inset-ring-destructive-hover", focusWithinTriggerDestructive],
            disabled && "pointer-events-none opacity-disabled",
            multiFrame,
            className,
          )}
          data-multi=""
        >
          {chosen.map((option) => (
            <span
              key={option.value}
              className="relative z-10 inline-flex h-5 items-center rounded-sm bg-secondary pr-5 pl-2 text-label-sm text-secondary-foreground"
            >
              {option.label}
              <button
                type="button"
                aria-label={`Retirer ${option.label}`}
                data-tag-remove=""
                onClick={(event) => {
                  // Au clavier, le focus passe à la croix du tag suivant, sinon au champ.
                  const all = [...(event.currentTarget.closest("[data-multi]")?.querySelectorAll("[data-tag-remove]") ?? [])];
                  const index = all.indexOf(event.currentTarget);
                  update(value.filter((v) => v !== option.value));
                  requestAnimationFrame(() => {
                    const left = [...(triggerRef.current?.closest("[data-multi]")?.querySelectorAll<HTMLElement>("[data-tag-remove]") ?? [])];
                    (left[index] ?? triggerRef.current)?.focus();
                  });
                }}
                className={cn(
                  "absolute right-1 inline-flex cursor-pointer rounded-xs text-muted-foreground before:absolute before:-inset-1.5 hover:text-foreground",
                  focusRing,
                )}
              >
                <X aria-hidden className="size-3" />
              </button>
            </span>
          ))}
          {/* Déclencheur hors du flux : un bouton invisible qui couvre tout le champ, sous les tags.
              Il ne prend aucune place, donc le champ garde 42 px tant que les tags tiennent sur une ligne. */}
          <Popover.Trigger
            ref={triggerRef}
            id={id}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
            aria-invalid={invalid || undefined}
            aria-haspopup="listbox"
            {...triggerState}
            className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none"
          />
          {chosen.length === 0 && (
            <span className="pointer-events-none truncate text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown
            aria-hidden
            className={cn("pointer-events-none absolute icon-sm text-muted-foreground", chevronPlace)}
          />
        </div>
      </Popover.Anchor>
      {name && value.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      {/* La liste reste ouverte pour choisir plusieurs options ; elle se ferme au clic dehors, avec Échap ou,
          dans la feuille, avec « Valider » (le seul moyen visible, et le seul pour un lecteur d'écran mobile). */}
      <ComboboxPanel
        form={form}
        open={open}
        heading={heading}
        container={container}
        close={() => setOpen(false)}
        triggerRef={triggerRef}
        keepFocus
        footer={
          <Button variant="primary" size="lg" className="w-full" onClick={() => setOpen(false)}>
            {doneLabel}
          </Button>
        }
      >
        <OptionList
          options={options}
          isSelected={(v) => value.includes(v)}
          onPick={(v) => update(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          multiple
          label={ariaLabel ?? fieldLabel}
          form={form}
        />
      </ComboboxPanel>
    </Popover.Root>
  );
}

/** Rendu seul d'un tag de Multi Combobox, pour la doc. */
export function MultiComboboxTag({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-flex h-5 items-center rounded-sm bg-secondary pr-5 pl-2 text-label-sm text-secondary-foreground">
      {children}
      <X aria-hidden className="absolute right-1 size-3 text-muted-foreground" />
    </span>
  );
}
