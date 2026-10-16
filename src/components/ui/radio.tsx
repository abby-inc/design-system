"use client";

import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { focusPeer, focusPeerDestructive } from "@/components/ui/focus";
import { cn } from "@/lib/utils";

type RadioGroupContext = {
  name: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
};

const GroupContext = createContext<RadioGroupContext | null>(null);

type RadioProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  /** Valeur de l'option, comparée à celle du groupe. */
  value: string;
  /** Bouton en erreur, visuellement (aucun choix alors qu'il est obligatoire). L'annonce se fait par RadioGroup invalid. */
  invalid?: boolean;
};

/**
 * Bouton radio 16 px : un seul choix parmi plusieurs.
 * Un bouton natif invisible de 24 px (zone de clic, flèches du clavier, libellé via <label>) pilote le rond dessiné.
 * Dans un RadioGroup, le nom, la valeur cochée et l'erreur viennent du groupe.
 */
export function Radio({ value, invalid, className, onChange, disabled, ...props }: RadioProps) {
  const group = useContext(GroupContext);
  const isInvalid = invalid ?? group?.invalid ?? false;
  const checkedProps = group
    ? group.value !== undefined
      ? { checked: group.value === value }
      : group.defaultValue !== undefined
        ? { defaultChecked: group.defaultValue === value }
        : {}
    : {};

  return (
    <span className={cn("relative inline-flex size-4 shrink-0 has-disabled:opacity-disabled", className)}>
      <input
        type="radio"
        value={value}
        name={group?.name}
        disabled={disabled ?? group?.disabled}
        required={props.required ?? group?.required}
        className="peer absolute -inset-1 z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        onChange={(event) => {
          if (event.target.checked) group?.onValueChange?.(value);
          onChange?.(event);
        }}
        {...checkedProps}
        {...props}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none flex size-4 items-center justify-center rounded-full border bg-background transition-colors",
          "border-muted-foreground peer-hover:border-primary",
          "peer-checked:border-primary peer-checked:bg-primary peer-checked:peer-hover:border-primary-hover peer-checked:peer-hover:bg-primary-hover",
          focusPeer,
          "peer-disabled:peer-hover:border-muted-foreground",
          isInvalid && [
            "border-destructive peer-hover:border-destructive-hover peer-checked:border-destructive peer-checked:peer-hover:border-destructive",
            focusPeerDestructive,
          ],
          // Point blanc de 8 px, visible seulement quand le bouton est coché.
          "[&>span]:hidden peer-checked:[&>span]:block",
        )}
      >
        <span className="size-2 rounded-full bg-primary-foreground" />
      </span>
    </span>
  );
}

type RadioGroupProps = Omit<ComponentProps<"fieldset">, "onChange"> & {
  /** Nom commun des boutons : c'est lui qui rend le choix exclusif et active les flèches du clavier. */
  name: string;
  /** Question posée, lue par les lecteurs d'écran avant les options. */
  legend?: ReactNode;
  /** Masquer la légende à l'écran (elle reste lue), quand un titre visible la remplace. */
  hideLegend?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  /** Un choix est obligatoire : le formulaire refuse de partir tant qu'aucune option n'est cochée. */
  required?: boolean;
  /** Options les unes sous les autres (défaut) ou côte à côte. */
  orientation?: "vertical" | "horizontal";
};

/** Groupe de choix unique : 2 à 5 options exclusives, toutes visibles. */
export function RadioGroup({
  name,
  legend,
  hideLegend = false,
  value,
  defaultValue,
  onValueChange,
  invalid,
  disabled,
  required,
  orientation = "vertical",
  className,
  children,
  ...props
}: RadioGroupProps) {
  return (
    <GroupContext.Provider value={{ name, value, defaultValue, onValueChange, invalid, disabled, required }}>
      {/* L'erreur s'annonce sur le groupe (aria-invalid n'existe pas sur un bouton radio). */}
      <fieldset
        role="radiogroup"
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        className={cn("min-w-0", className)}
        {...props}
      >
        {legend && (
          <legend className={cn("mb-2 text-label-md text-foreground", hideLegend && "sr-only")}>{legend}</legend>
        )}
        <div className={cn("flex gap-2", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap gap-x-6")}>
          {children}
        </div>
      </fieldset>
    </GroupContext.Provider>
  );
}
