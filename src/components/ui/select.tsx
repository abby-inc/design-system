"use client";

import type { ComponentProps, ReactNode } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { fieldTriggerClass, menuItemVariants, menuPanel } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

type SelectProps = Omit<ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  /** Texte gris quand rien n'est choisi : un exemple ou « Choisir… », jamais le libellé. */
  placeholder?: string;
  /** Valeur refusée : bordure et anneau rouges ; afficher un Hint qui dit quoi faire. */
  invalid?: boolean;
  /** Icône lucide-react à gauche du champ. */
  iconLeft?: ReactNode;
  /** Les options : <SelectItem value="…">Libellé</SelectItem>. */
  children: ReactNode;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
};

/**
 * Choix d'une valeur dans une liste déroulante (plus de 5 options).
 * Clavier : Entrée, Espace ou flèche bas ouvrent ; flèches pour parcourir ; une lettre saute à l'option ; Échap ferme.
 */
export function Select({
  placeholder = "Choisir…",
  invalid = false,
  iconLeft,
  children,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SelectProps) {
  return (
    <SelectPrimitive.Root {...props}>
      <SelectPrimitive.Trigger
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
    </SelectPrimitive.Root>
  );
}

type SelectItemProps = ComponentProps<typeof SelectPrimitive.Item> & {
  size?: "sm" | "md" | "lg";
};

/** Une option de Select : ligne Dropdown Menu, coche à droite quand elle est choisie. */
export function SelectItem({ size, className, children, ...props }: SelectItemProps) {
  return (
    <SelectPrimitive.Item className={cn(menuItemVariants({ size }), "pr-8", className)} {...props}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 inline-flex">
        <Check aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
