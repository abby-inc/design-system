"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { focusRing, focusWithinTrigger, focusWithinTriggerDestructive } from "@/components/ui/focus";
import { fieldTriggerClass, menuItemVariants, menuPanel } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type ComboboxOption = { value: string; label: string; disabled?: boolean };

/** Sans accents ni majuscules : « Ile » trouve « Île-de-France ». */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/**
 * Liste filtrable du panneau : champ « Rechercher » en tête (Dropdown Menu Search = True),
 * puis les options. Modèle combobox de l'ARIA : le focus reste dans la recherche,
 * les flèches déplacent l'option active, Entrée la choisit.
 */
function OptionList({
  options,
  isSelected,
  onPick,
  searchPlaceholder,
  emptyText,
  multiple,
  label,
}: {
  label?: string;
  options: ComboboxOption[];
  isSelected: (value: string) => boolean;
  onPick: (value: string) => void;
  searchPlaceholder: string;
  emptyText: string;
  multiple: boolean;
}) {
  const listId = useId();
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
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2 px-2 py-1.5 text-muted-foreground">
        <Search aria-hidden className="icon-sm shrink-0" />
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
          className="min-w-0 flex-1 bg-transparent text-body-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      {/* Hors de la liste : annoncé par les lecteurs d'écran quand la recherche ne trouve rien. */}
      <p role="status" className={cn("px-2 py-2 text-body-sm text-muted-foreground", filtered.length > 0 && "sr-only")}>
        {filtered.length === 0 ? emptyText : ""}
      </p>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        aria-multiselectable={multiple || undefined}
        className={cn("max-h-64 overflow-y-auto", filtered.length === 0 && "hidden")}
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
              className={cn(menuItemVariants({ size: "md" }), "pr-8")}
            >
              <span className="truncate">{option.label}</span>
              {selected && <Check aria-hidden className="absolute right-2" />}
            </li>
          );
        })}
      </ul>
    </div>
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
};

type ComboboxProps = CommonProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Nom du champ dans un formulaire : la valeur part dans un champ caché. */
  name?: string;
};

/** Choix d'une valeur dans une longue liste, avec recherche (au-delà d'environ 10 options). */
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
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState(defaultValue ?? "");
  const value = valueProp ?? inner;
  const current = options.find((option) => option.value === value);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        ref={triggerRef}
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        aria-haspopup="listbox"
        data-placeholder={current ? undefined : ""}
        className={cn(fieldTriggerClass({ invalid }), className)}
      >
        <span className="truncate">{current?.label ?? placeholder}</span>
        <ChevronsUpDown aria-hidden className="icon-sm" />
      </Popover.Trigger>
      {name && <input type="hidden" name={name} value={value} />}
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className={cn(menuPanel, "w-(--radix-popover-trigger-width) min-w-56")}
          // À la fermeture, le focus revient au champ.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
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
            label={ariaLabel}
          />
        </Popover.Content>
      </Popover.Portal>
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
};

/** Plusieurs choix dans une longue liste : les choix retenus s'affichent en tags dans le champ. */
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
}: MultiComboboxProps) {
  const [open, setOpen] = useState(false);
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const value = valueProp ?? inner;
  const triggerRef = useRef<HTMLButtonElement>(null);

  function update(next: string[]) {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  }

  const chosen = value.map((v) => options.find((option) => option.value === v)).filter(Boolean) as ComboboxOption[];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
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
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className={cn(menuPanel, "w-(--radix-popover-trigger-width) min-w-56")}
          // La liste reste ouverte pour choisir plusieurs options ; elle se ferme au clic dehors ou avec Échap.
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
          <OptionList
            options={options}
            isSelected={(v) => value.includes(v)}
            onPick={(v) => update(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}
            searchPlaceholder={searchPlaceholder}
            emptyText={emptyText}
            multiple
            label={ariaLabel}
          />
        </Popover.Content>
      </Popover.Portal>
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
